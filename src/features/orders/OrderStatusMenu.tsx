import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { SelectField } from "@/components/SelectField";
import { OrderStatusReadOnly } from "./OrderStatusReadOnly";
import { statusColors } from "./statusColors";
import { setOrderStatus, STOCK_STATUSES, type OrderSummary } from "./ordersApi";

export function OrderStatusMenu({ order }: { order: OrderSummary }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const mutation = useMutation({
        mutationFn: (status: string) => setOrderStatus(order.id, status),
        onSuccess: () => toast.success(t("orders.updated")),
        onError: () => toast.error(t("orders.notSaved")),
        onSettled: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
    });

    if (order.availableStatuses.length === 0) return <OrderStatusReadOnly status={order.status} />;

    function change(status: string) {
        // the stock step opens the order, to check what really arrived
        if (STOCK_STATUSES.includes(status)) {
            navigate(`/orders/${order.id}`, { state: { status } });
        } else {
            mutation.mutate(status);
        }
    }

    return (
        <div className="w-48">
            <SelectField
                label={`${t("orders.columns.status")} #${order.id}`}
                id={`order-status-${order.id}`}
                value={order.status}
                onValueChange={change}
                options={[order.status, ...order.availableStatuses].map((status) => ({
                    value: status,
                    label: t(`orders.status.${status}`),
                }))}
                disabled={mutation.isPending}
                hideLabel
                clearable={false}
                className={`${statusColors[order.status]} [&_svg]:text-current!`}
            />
        </div>
    );
}
