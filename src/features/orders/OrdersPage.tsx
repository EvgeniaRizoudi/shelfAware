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
import { OrderStatusBadge } from "./OrderStatusBadge";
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
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("orders.columns.order")}</TableHead>
                        <TableHead>{t("orders.columns.requestedBy")}</TableHead>
                        <TableHead>{t("orders.columns.type")}</TableHead>
                        <TableHead className="text-right">{t("orders.columns.products")}</TableHead>
                        <TableHead>{t("orders.columns.status")}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {!isPending && orders.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground">
                                {t("orders.empty")}
                            </TableCell>
                        </TableRow>
                    )}
                    {orders.map((order) => (
                        <TableRow key={order.id}>
                            <TableCell>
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
                            <TableCell>
                                {order.requestedBy}
                                {order.place && ` → ${localizedName(order.place, i18n.language)}`}
                            </TableCell>
                            <TableCell>{t(`orders.type.${order.type}`)}</TableCell>
                            <TableCell className="text-right tabular-nums">
                                {order.lineCount}
                            </TableCell>
                            <TableCell>
                                <OrderStatusBadge status={order.status} />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
