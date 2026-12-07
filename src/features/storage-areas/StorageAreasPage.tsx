import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { getAreaStyle } from "./areaStyles";
import { localizedName } from "./localizedName";
import { fetchStorageAreas } from "./storageAreasApi";

export function StorageAreasPage() {
    const { t, i18n } = useTranslation();
    const { data: areas = [] } = useQuery({
        queryKey: ["storage-areas"],
        queryFn: fetchStorageAreas,
    });

    return (
        <div className="flex flex-col gap-5">
            <h1>{t("storageAreas.title")}</h1>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
                {areas.map((area) => {
                    const { icon: Icon, color } = getAreaStyle(area.code);
                    return (
                        <NavLink
                            key={area.code}
                            to={`/storage-areas/${area.code}`}
                            className="flex flex-col gap-3 rounded-lg border bg-card p-4 transition-shadow hover:border-primary hover:shadow-md"
                        >
                            <div>
                                <h2 className="flex items-center gap-2 text-base font-bold">
                                    <Icon className="size-6 shrink-0" style={{ color }} />
                                    {localizedName(area, i18n.language)}
                                </h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {area.temperatureGuidance}
                                </p>
                            </div>
                            <p className="mt-auto text-sm font-semibold tabular-nums">
                                {t("storageAreas.productCount", { count: area.itemCount })}
                            </p>
                        </NavLink>
                    );
                })}
            </div>
        </div>
    );
}
