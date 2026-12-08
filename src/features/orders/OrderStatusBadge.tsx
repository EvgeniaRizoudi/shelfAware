import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";

const colors: Record<string, string> = {
    new: "bg-info text-info-foreground",
    stored: "bg-success text-success-foreground",
    delivered: "bg-success text-success-foreground",
    cancelled: "bg-muted text-muted-foreground",
};

export function OrderStatusBadge({ status }: { status: string }) {
    const { t } = useTranslation();
    return (
        <Badge className={colors[status] ?? "bg-secondary text-secondary-foreground"}>
            {t(`orders.status.${status}`)}
        </Badge>
    );
}
