import { useState } from "react";
import { isAxiosError } from "axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { PlaceChoice } from "@/components/PlaceChoice";
import { AreaCard } from "@/features/storage-areas/AreaCard";
import { localizedName } from "@/features/storage-areas/localizedName";
import type { StorageAreaItem } from "@/features/storage-areas/storageAreasApi";
import { parseScan } from "@/lib/gs1";
import type { Scan } from "./receipt";
import { ScanProduct } from "./ScanProduct";
import { fetchTakeAreas, fetchTakeBarcode, fetchTakeItems, type TakeArea } from "./takeApi";
import { useTakeContext } from "./useTakeContext";

type ShelfQuestion = {
    area: TakeArea;
    matches: { place: string; item: StorageAreaItem }[];
    scan: Scan;
};

export function TakeAreasPage() {
    const { t, i18n } = useTranslation();
    const queryClient = useQueryClient();
    const { addItem } = useTakeContext();
    const [question, setQuestion] = useState<ShelfQuestion>();
    const { data: areas = [] } = useQuery({
        queryKey: ["storage-areas", "take"],
        queryFn: fetchTakeAreas,
    });

    // on a phone the receipt is below the rooms, so say what was added
    function add(item: StorageAreaItem, area: TakeArea, place: string, scan: Scan) {
        addItem(item, area, place, scan);
        toast.success(t("take.scan.added", { name: localizedName(item, i18n.language) }));
    }

    async function handleScan(text: string) {
        setQuestion(undefined);
        const { barcode, expiresOn } = parseScan(text);
        try {
            const scanned = await fetchTakeBarcode(barcode);
            const area = areas.find((area) => area.code === scanned.areaCode);
            const shelves = await Promise.all(
                (area?.places ?? []).map(async ({ code: place }) => {
                    const items = await queryClient.fetchQuery({
                        queryKey: ["storage-areas", "take", scanned.areaCode, place],
                        queryFn: () => fetchTakeItems(scanned.areaCode, place),
                    });
                    const item = items.find((item) => item.code === scanned.code);
                    return item ? { place, item } : null;
                }),
            );
            const matches = shelves.filter((shelf) => shelf !== null);
            if (!area || matches.length === 0) {
                toast.error(t("take.scan.notInStock"));
                return;
            }
            const scan = { amount: scanned.amount, expiresOn };
            if (matches.length === 1) {
                add(matches[0].item, area, matches[0].place, scan);
                return;
            }
            setQuestion({ area, matches, scan });
        } catch (error) {
            // other failures already get their message from the api client
            if (isAxiosError(error) && error.response?.status === 404) {
                toast.error(t("take.scan.unknownInRooms"));
            }
        }
    }

    function chooseShelf({ area, matches, scan }: ShelfQuestion, place: string) {
        const match = matches.find((match) => match.place === place)!;
        add(match.item, area, place, scan);
        setQuestion(undefined);
    }

    return (
        <div className="flex flex-col gap-5">
            <h1>{t("take.title")}</h1>
            {areas.length > 0 && <ScanProduct onScan={handleScan} />}
            {question && (
                <PlaceChoice
                    label={t("take.whichShelf")}
                    places={question.area.places.filter((place) =>
                        question.matches.some((match) => match.place === place.code),
                    )}
                    value={undefined}
                    onChange={(place) => chooseShelf(question, place)}
                />
            )}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
                {areas.map((area) => (
                    <AreaCard key={area.code} area={area} to={`/take/${area.code}`} />
                ))}
            </div>
        </div>
    );
}
