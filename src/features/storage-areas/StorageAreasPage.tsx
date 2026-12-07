import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { AreaCard } from "./AreaCard";
import { fetchStorageAreas } from "./storageAreasApi";

export function StorageAreasPage() {
    const { t } = useTranslation();
    const { data: areas = [] } = useQuery({
        queryKey: ["storage-areas"],
        queryFn: fetchStorageAreas,
    });

    return (
        <div className="flex flex-col gap-5">
            <h1>{t("storageAreas.title")}</h1>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
                {areas.map((area) => (
                    <AreaCard key={area.code} area={area} to={`/storage-areas/${area.code}`} />
                ))}
            </div>
        </div>
    );
}
