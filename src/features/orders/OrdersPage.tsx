import { ScanBarcode } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { localizedName } from "@/features/storage-areas/localizedName";
import { OrderStatusMenu } from "./OrderStatusMenu";
import { fetchOrders } from "./ordersApi";

export function OrdersPage() {
    const { t, i18n } = useTranslation();
    const { data: orders = [], isPending } = useQuery({
        queryKey: ["orders"],
        queryFn: fetchOrders,
        refetchOnMount: "always",
    });

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1>{t("orders.title")}</h1>
                <Button asChild>
                    <NavLink to="/orders/new">{t("orders.new")}</NavLink>
                </Button>
            </div>
            <Table className="table-cards">
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("orders.columns.order")}</TableHead>
                        <TableHead>{t("orders.columns.requestedBy")}</TableHead>
                        <TableHead>{t("orders.columns.type")}</TableHead>
                        <TableHead className="text-right">{t("orders.columns.products")}</TableHead>
                        <TableHead>{t("orders.columns.status")}</TableHead>
                        <TableHead>
                            <span className="sr-only">{t("deliveries.scan")}</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {!isPending && orders.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center text-muted-foreground">
                                {t("orders.empty")}
                            </TableCell>
                        </TableRow>
                    )}
                    {orders.map((order) => (
                        <TableRow key={order.id}>
                            <TableCell data-label={t("orders.columns.order")}>
                                <NavLink
                                    to={`/orders/${order.id}`}
                                    className="font-semibold text-primary underline-offset-4 hover:underline"
                                >
                                    #{order.id} ·{" "}
                                    {new Date(order.createdAt).toLocaleString(i18n.language, {
                                        dateStyle: "short",
                                        timeStyle: "short",
                                    })}
                                </NavLink>
                            </TableCell>
                            <TableCell data-label={t("orders.columns.requestedBy")}>
                                {order.requestedBy}
                                {order.place && ` → ${localizedName(order.place, i18n.language)}`}
                            </TableCell>
                            <TableCell data-label={t("orders.columns.type")}>
                                {t(`orders.type.${order.type}`)}
                            </TableCell>
                            <TableCell
                                data-label={t("orders.columns.products")}
                                className="text-right tabular-nums"
                            >
                                {order.lineCount}
                            </TableCell>
                            <TableCell data-label={t("orders.columns.status")}>
                                <OrderStatusMenu order={order} />
                            </TableCell>
                            <TableCell className="text-right">
                                {order.canReceive && (
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="icon"
                                        className="size-11 rounded-full text-primary"
                                    >
                                        <NavLink
                                            to={`/orders/${order.id}/delivery`}
                                            aria-label={`${t("deliveries.scan")} #${order.id}`}
                                            title={t("deliveries.scan")}
                                        >
                                            <ScanBarcode className="size-5" />
                                        </NavLink>
                                    </Button>
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
