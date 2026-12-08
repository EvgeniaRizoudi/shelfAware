import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { ArrowLeft } from "lucide-react";
import { AreaCard } from "@/features/storage-areas/AreaCard";
import { fetchOrderAreas } from "./ordersApi";

export function NewOrderAreasPage() {
    const { t } = useTranslation();
    const { data: areas = [] } = useQuery({
        queryKey: ["storage-areas", "order"],
        queryFn: fetchOrderAreas,
    });

    return (
        <div className="flex flex-col gap-5">
            <NavLink
                to="/orders"
                end
                className="flex w-fit items-center gap-1 text-sm font-medium text-primary"
            >
                <ArrowLeft className="size-4" />
                {t("orders.title")}
            </NavLink>
            <h1>{t("orders.new")}</h1>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
                {areas.map((area) => (
                    <AreaCard key={area.code} area={area} to={`/orders/new/${area.code}`} />
                ))}
            </div>
        </div>
    );
}
