import { useQuery } from "@tanstack/react-query";
import { Circle, CircleCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { fetchOrder } from "@/features/orders/ordersApi";
import { localizedName } from "@/features/storage-areas/localizedName";

export function OrderChecklist({ id, scannedCodes }: { id: string; scannedCodes: string[] }) {
    const { t, i18n } = useTranslation();
    const { data: order } = useQuery({ queryKey: ["orders", id], queryFn: () => fetchOrder(id) });
    if (!order) return null;

    return (
        <ul className="rounded-lg border bg-card px-4 shadow-sm">
            {order.lines.map((line) => {
                const isScanned = scannedCodes.includes(line.code);
                const Icon = isScanned ? CircleCheck : Circle;
                return (
                    <li
                        key={line.code}
                        className="flex items-center gap-3 border-b border-dashed py-2 last:border-b-0"
                    >
                        <Icon
                            className={`size-5 shrink-0 ${isScanned ? "text-primary" : "text-muted-foreground"}`}
                            role="img"
                            aria-label={t(isScanned ? "deliveries.checked" : "deliveries.waiting")}
                        />
                        <span className="flex-1 font-medium">
                            {localizedName(line, i18n.language)}
                        </span>
                        <span className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                            {t("orders.ordered", { count: line.quantity })}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}
