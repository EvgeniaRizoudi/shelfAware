import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { getAreaStyle } from "./areaStyles";
import { localizedName } from "./localizedName";
import type { StorageArea } from "./storageAreasApi";

export function AreaCard({ area, to }: { area: StorageArea; to: string }) {
    const { t, i18n } = useTranslation();
    const { icon: Icon, color } = getAreaStyle(area.code);

    return (
        <NavLink
            to={to}
            className="flex flex-col gap-3 rounded-lg border bg-card p-4 transition-shadow hover:border-primary hover:shadow-md"
        >
            <div>
                <h2 className="flex items-center gap-2 text-base font-bold">
                    <Icon className="size-6 shrink-0" style={{ color }} />
                    {localizedName(area, i18n.language)}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">{area.temperatureGuidance}</p>
            </div>
            <p className="mt-auto text-sm font-semibold tabular-nums">
                {t("storageAreas.productCount", { count: area.itemCount })}
            </p>
        </NavLink>
    );
}
