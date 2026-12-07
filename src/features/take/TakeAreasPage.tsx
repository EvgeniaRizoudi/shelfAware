import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { AreaCard } from "@/features/storage-areas/AreaCard";
import { fetchTakeAreas } from "./takeApi";

export function TakeAreasPage() {
    const { t } = useTranslation();
    const { data: areas = [] } = useQuery({
        queryKey: ["storage-areas", "take"],
        queryFn: fetchTakeAreas,
    });

    return (
        <div className="flex flex-col gap-5">
            <h1>{t("take.title")}</h1>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
                {areas.map((area) => (
                    <AreaCard key={area.code} area={area} to={`/take/${area.code}`} />
                ))}
            </div>
        </div>
    );
}
