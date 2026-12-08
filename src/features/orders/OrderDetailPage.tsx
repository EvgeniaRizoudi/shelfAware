import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { NavLink, useLocation, useParams } from "react-router";
import { toast } from "sonner";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { QuantityStepper } from "@/components/QuantityStepper";
import { localizedName } from "@/features/storage-areas/localizedName";
import { isWholeQuantity } from "./cart";
import { OrderStatusReadOnly } from "./OrderStatusReadOnly";
import {
    cancelOrder,
    fetchOrder,
    setBoughtElsewhere,
    setOrderStatus,
    STOCK_STATUSES,
    updateOrder,
    type OrderDetail,
} from "./ordersApi";

export function OrderDetailPage() {
    const { t } = useTranslation();
    const { id = "" } = useParams();
    const { data: order } = useQuery({
        queryKey: ["orders", id],
        queryFn: () => fetchOrder(id),
        refetchOnMount: "always",
    });

    return (
        <div className="flex max-w-3xl flex-col gap-4">
            <NavLink
                to="/orders"
                end
                className="flex w-fit items-center gap-1 text-sm font-medium text-primary"
            >
                <ArrowLeft className="size-4" />
                {t("orders.title")}
            </NavLink>
            {/* a new status starts the quantity fields again */}
            {order && <OrderView key={`${order.id}-${order.status}`} order={order} />}
        </div>
    );
}

function OrderView({ order }: { order: OrderDetail }) {
    const { t, i18n } = useTranslation();
    // the table can ask to finish an order from any step
    const asked: string | undefined = useLocation().state?.status;
    const target = asked && order.availableStatuses.includes(asked) ? asked : order.nextStatus;
    const queryClient = useQueryClient();
    const [edited, setEdited] = useState<Record<string, string>>({});

    const isCounting = !!target && STOCK_STATUSES.includes(target);
    const hasInputs = order.canEdit || isCounting;
    const quantityOf = (code: string, ordered: number) => edited[code] ?? String(ordered);
    const lines = order.lines.map((line) => ({
        code: line.code,
        quantity: Number(quantityOf(line.code, line.quantity)),
    }));
    const kept = lines.filter((line) => line.quantity > 0);
    const isValid = order.lines.every((line) => {
        const value = quantityOf(line.code, line.quantity);
        return value === "" || value === "0" || isWholeQuantity(value);
    });

    const mutation = useMutation({
        mutationFn: (action: () => Promise<void>) => action(),
        onSuccess: () => toast.success(t("orders.updated")),
        onError: () => toast.error(t("orders.notSaved")),
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            queryClient.invalidateQueries({ queryKey: ["storage-areas"] });
        },
    });

    return (
        <>
            <div className="flex flex-wrap items-center gap-3">
                <h1>
                    {t("orders.order")} #{order.id}
                </h1>
                <OrderStatusReadOnly status={order.status} />
            </div>
            <p className="text-sm text-muted-foreground">
                {order.requestedBy}
                {order.place && ` → ${localizedName(order.place, i18n.language)}`}
                {" · "}
                {t(`orders.type.${order.type}`)}
            </p>
            {isCounting && <p className="text-sm font-medium">{t("orders.countHint")}</p>}
            <ul className="rounded-lg border bg-card px-4 shadow-sm">
                {order.lines.map((line) => {
                    const name = localizedName(line, i18n.language);
                    return (
                        <li
                            key={line.code}
                            className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed py-3 last:border-b-0"
                        >
                            <div>
                                <p className="font-semibold">{name}</p>
                                <p className="text-xs text-muted-foreground">
                                    {localizedName(line.area, i18n.language)} ·{" "}
                                    {localizedName(line.purchaseUnit, i18n.language)}{" "}
                                    {line.packageQuantity.toLocaleString(i18n.language)} {line.unit}
                                </p>
                                {order.canReceive ? (
                                    <label className="flex min-h-11 items-center gap-2 text-sm">
                                        <Checkbox
                                            checked={line.boughtElsewhere}
                                            disabled={mutation.isPending}
                                            onCheckedChange={(checked) =>
                                                mutation.mutate(() =>
                                                    setBoughtElsewhere(
                                                        order.id,
                                                        line.code,
                                                        checked === true,
                                                    ),
                                                )
                                            }
                                        />
                                        {t("orders.boughtElsewhere")}
                                    </label>
                                ) : (
                                    line.boughtElsewhere && (
                                        <p className="text-sm font-medium">
                                            {t("orders.boughtElsewhere")}
                                        </p>
                                    )
                                )}
                            </div>
                            {hasInputs ? (
                                <div className="flex items-center gap-2">
                                    {isCounting && (
                                        <span className="text-sm text-muted-foreground">
                                            {t("orders.ordered", { count: line.quantity })}
                                        </span>
                                    )}
                                    <QuantityStepper
                                        name={name}
                                        value={quantityOf(line.code, line.quantity)}
                                        onChange={(value) =>
                                            setEdited((edited) => ({
                                                ...edited,
                                                [line.code]: value,
                                            }))
                                        }
                                    />
                                </div>
                            ) : (
                                <p className="flex items-center gap-2 font-semibold tabular-nums">
                                    {!!line.receivedQuantity && (
                                        <CircleCheck className="size-5 text-primary" aria-hidden />
                                    )}
                                    {line.quantity}
                                    {line.receivedQuantity !== null &&
                                        ` (${t("orders.arrived", {
                                            count: Math.round(line.receivedQuantity * 100) / 100,
                                        })})`}
                                </p>
                            )}
                        </li>
                    );
                })}
            </ul>
            {hasInputs && !isValid && (
                <p className="text-xs text-destructive">{t("orders.wholePackages")}</p>
            )}
            <div className="flex flex-wrap gap-2">
                {order.canReceive && (
                    <Button asChild variant="outline">
                        <NavLink to={`/orders/${order.id}/delivery`}>
                            {t("deliveries.scan")}
                        </NavLink>
                    </Button>
                )}
                {order.canEdit && (
                    <>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={mutation.isPending || !isValid || kept.length === 0}
                            onClick={() => mutation.mutate(() => updateOrder(order.id, kept))}
                        >
                            {t("orders.save")}
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={mutation.isPending}
                            onClick={() => mutation.mutate(() => cancelOrder(order.id))}
                        >
                            {t("orders.cancel")}
                        </Button>
                    </>
                )}
                {target && (
                    <Button
                        type="button"
                        disabled={mutation.isPending || (isCounting && !isValid)}
                        onClick={() =>
                            mutation.mutate(() =>
                                setOrderStatus(order.id, target!, isCounting ? lines : undefined),
                            )
                        }
                    >
                        {t("orders.markAs", {
                            status: t(`orders.status.${target}`),
                        })}
                    </Button>
                )}
            </div>
        </>
    );
}
