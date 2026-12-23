import { useCallback, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Outlet, useNavigate } from "react-router";
import { toast } from "sonner";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SummaryDialog } from "@/components/SummaryDialog";
import type { SummaryGroup } from "@/components/SummaryList";
import { receiptTitle } from "@/components/receiptTitle";
import { localizedName } from "@/features/storage-areas/localizedName";
import { addItems, isWholeQuantity, keyOf, lineKey, type CartLine } from "./cart";
import { createOrder } from "./ordersApi";
import type { NewOrderContext } from "./useNewOrderContext";

export function NewOrderLayout() {
    const { t, i18n } = useTranslation();
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const [lines, setLines] = useState<CartLine[]>([]);
    const [showSummary, setShowSummary] = useState(false);

    const add = useCallback<NewOrderContext["add"]>(
        (items, area, place) => setLines((lines) => addItems(lines, items, area, place)),
        [],
    );

    const [places, setPlaces] = useState<Record<string, string>>({});

    function change(key: string, changes: Partial<CartLine>) {
        setLines((lines) =>
            lines.map((line) => (keyOf(line) === key ? { ...line, ...changes } : line)),
        );
    }

    const context: NewOrderContext = {
        lines,
        add,
        change,
        places,
        choosePlace: (areaCode, place) => setPlaces((places) => ({ ...places, [areaCode]: place })),
        pick: (item, area, place) =>
            setLines((lines) =>
                addItems(lines, [item], area, place).map((line) =>
                    keyOf(line) === lineKey(item.code, place) ? { ...line, checked: true } : line,
                ),
            ),
    };

    const mutation = useMutation({
        mutationFn: createOrder,
        onSuccess: () => {
            toast.success(t("orders.sent"));
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            navigate("/orders");
        },
        onError: () => toast.error(t("orders.notSaved")),
        onSettled: () => setShowSummary(false),
    });

    const checked = lines.filter((line) => line.checked);
    const groups: SummaryGroup[] = [];
    for (const line of checked) {
        const key = `${line.area.code} ${line.place}`;
        let group = groups.find((group) => group.key === key);
        if (!group) {
            group = {
                key,
                title: receiptTitle(line.area, line.place, i18n.language),
                rows: [],
            };
            groups.push(group);
        }
        const unit = line.item.purchaseUnit;
        const short = i18n.language === "el" ? unit.shortEl : unit.shortEn;
        group.rows.push({
            key: keyOf(line),
            name: localizedName(line.item, i18n.language),
            amount: `${line.quantity || 0} ${short ?? localizedName(unit, i18n.language)}`,
        });
    }
    const isReady = checked.length > 0 && checked.every((line) => isWholeQuantity(line.quantity));

    return (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <Outlet context={context} />
            <aside className="flex flex-col gap-2 rounded-lg border bg-card p-4 shadow-sm">
                <h2 className="border-b border-dashed pb-2 text-base font-bold">
                    {t("orders.receipt")}
                </h2>
                {checked.length === 0 && (
                    <p className="py-4 text-sm text-muted-foreground">{t("orders.emptyReceipt")}</p>
                )}
                {groups.map((group) => (
                    <section key={group.key}>
                        <h3 className="pt-2 text-sm font-bold text-muted-foreground">
                            {group.title}
                        </h3>
                        <ul>
                            {group.rows.map((row) => (
                                <li
                                    key={row.key}
                                    className="grid grid-cols-[1fr_4.5rem_2rem] items-center gap-2 border-b border-dashed py-1"
                                >
                                    <span className="text-sm">{row.name}</span>
                                    <span className="text-right text-sm font-semibold whitespace-nowrap tabular-nums">
                                        {row.amount}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => change(row.key, { checked: false })}
                                        aria-label={t("quantity.remove", { name: row.name })}
                                    >
                                        <X />
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
                <Button type="button" disabled={!isReady} onClick={() => setShowSummary(true)}>
                    {t("orders.review", { count: checked.length })}
                </Button>
            </aside>
            <SummaryDialog
                open={showSummary}
                title={t("orders.summary.title")}
                description={t("orders.summary.description")}
                confirmLabel={t("orders.summary.confirm")}
                backLabel={t("orders.summary.back")}
                groups={groups}
                isSaving={mutation.isPending}
                onConfirm={() =>
                    mutation.mutate(
                        checked.map((line) => ({
                            code: line.item.code,
                            place: line.place,
                            quantity: Number(line.quantity),
                        })),
                    )
                }
                onClose={() => setShowSummary(false)}
            />
        </div>
    );
}
