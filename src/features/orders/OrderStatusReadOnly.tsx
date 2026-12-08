import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { statusColors } from "./statusColors";

export function OrderStatusReadOnly({ status }: { status: string }) {
    const { t } = useTranslation();
    return (
        <Input
            readOnly
            aria-label={t("orders.columns.status")}
            value={t(`orders.status.${status}`)}
            className={`w-48 ${statusColors[status]}`}
        />
    );
}
