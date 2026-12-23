import { isAxiosError } from "axios";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Navigate, NavLink, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { PlaceChoice } from "@/components/PlaceChoice";
import { ProductSearch } from "@/components/ProductSearch";
import { parseScan } from "@/lib/gs1";
import { getAreaStyle } from "@/features/storage-areas/areaStyles";
import { localizedName } from "@/features/storage-areas/localizedName";
import { ScanProduct } from "./ScanProduct";
import { fetchTakeAreas, fetchTakeBarcode, fetchTakeItems } from "./takeApi";
import { useTakeContext } from "./useTakeContext";

export function TakeAreaPage() {
    const { t, i18n } = useTranslation();
    const { code = "" } = useParams();
    const { lines, places, choosePlace, addItem } = useTakeContext();
    const { data: areas } = useQuery({
        queryKey: ["storage-areas", "take"],
        queryFn: fetchTakeAreas,
    });
    const area = areas?.find((area) => area.code === code);
    // with several shelves nothing is loaded until one is picked
    const place = area?.places.length === 1 ? area.places[0].code : places[code];
    const { data: items = [] } = useQuery({
        queryKey: ["storage-areas", "take", code, place],
        queryFn: () => fetchTakeItems(code, place),
        enabled: !!place,
    });
    if (areas && !area) return <Navigate to="/take" replace />;
    if (!area) return <div />;

    const { icon: Icon, color } = getAreaStyle(code);

    async function handleScan(text: string) {
        const { barcode, expiresOn } = parseScan(text);
        try {
            const scanned = await fetchTakeBarcode(barcode);
            const item = items.find((item) => item.code === scanned.code);
            if (!item || !place) {
                toast.error(t("take.scan.notHere"));
                return;
            }
            addItem(item, area!, place, { amount: scanned.amount, expiresOn });
        } catch (error) {
            // other failures already get their message from the api client
            if (isAxiosError(error) && error.response?.status === 404) {
                toast.error(t("take.scan.unknown"));
            }
        }
    }

    return (
        <div className="flex flex-col gap-4">
            <NavLink
                to="/take"
                end
                className="flex w-fit items-center gap-1 text-sm font-medium text-primary"
            >
                <ArrowLeft className="size-4" />
                {t("take.rooms")}
            </NavLink>
            <h1 className="flex items-center gap-2">
                <Icon className="size-6" style={{ color }} />
                {localizedName(area, i18n.language)}
            </h1>
            {area.places.length > 1 && (
                <PlaceChoice
                    label={t("take.whichShelf")}
                    places={area.places}
                    value={place}
                    onChange={(place) => choosePlace(code, place)}
                />
            )}
            {place && <ScanProduct onScan={handleScan} />}
            {place && (
                <ProductSearch
                    key={`${code} ${place}`}
                    items={items}
                    addedCodes={lines
                        .filter((line) => line.place === place)
                        .map((line) => line.item.code)}
                    onPick={(item) => addItem(item, area, place)}
                />
            )}
        </div>
    );
}
