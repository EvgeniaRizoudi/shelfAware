import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SummarySheet } from "@/components/SummarySheet";
import { receiptTitle } from "@/components/receiptTitle";
import { localizedName } from "@/features/storage-areas/localizedName";
import { groupByArea, keyOf, lineError, newLine, type ReceiptLine } from "./receipt";
import { ReceiptLineRow } from "./ReceiptLineRow";
import { createTake } from "./takeApi";
import type { TakeContext } from "./useTakeContext";

export function TakeLayout() {
    const { t, i18n } = useTranslation();
    const queryClient = useQueryClient();
    const [lines, setLines] = useState<ReceiptLine[]>([]);
    const [showSummary, setShowSummary] = useState(false);

    const mutation = useMutation({
        mutationFn: createTake,
        onSuccess: () => {
            toast.success(t("take.saved"));
            setLines([]);
        },
        onError: () => toast.error(t("take.errors.notSaved")),
        onSettled: () => {
            setShowSummary(false);
            queryClient.invalidateQueries({ queryKey: ["storage-areas"] });
        },
    });

    const [places, setPlaces] = useState<Record<string, string>>({});
    const context: TakeContext = {
        lines,
        places,
        choosePlace: (areaCode, place) => setPlaces((places) => ({ ...places, [areaCode]: place })),
        addItem: (item, area, place) => setLines((lines) => [...lines, newLine(item, area, place)]),
    };

    function changeLine(key: string, changes: Partial<ReceiptLine>) {
        setLines((lines) =>
            lines.map((line) => (keyOf(line) === key ? { ...line, ...changes } : line)),
        );
    }

    function removeLine(key: string) {
        setLines((lines) => lines.filter((line) => keyOf(line) !== key));
    }

    function confirm() {
        mutation.mutate(
            lines.map((line) => ({
                code: line.item.code,
                place: line.place,
                amount: Number(line.amount),
                measure: line.measure,
            })),
        );
    }

    const isReady = lines.length > 0 && lines.every((line) => !lineError(line));

    return (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
            <Outlet context={context} />
            <aside className="flex flex-col gap-2 rounded-lg border bg-card p-4 shadow-sm">
                <h2 className="border-b border-dashed pb-2 text-base font-bold">
                    {t("take.receipt")}
                </h2>
                {lines.length === 0 && (
                    <p className="py-4 text-sm text-muted-foreground">{t("take.emptyReceipt")}</p>
                )}
                {groupByArea(lines).map(({ key, area, place, lines }) => (
                    <section key={key}>
                        <h3 className="pt-2 text-sm font-bold text-muted-foreground">
                            {receiptTitle(area, place, i18n.language)}
                        </h3>
                        <ul>
                            {lines.map((line) => (
                                <ReceiptLineRow
                                    key={keyOf(line)}
                                    line={line}
                                    onChange={(changes) => changeLine(keyOf(line), changes)}
                                    onRemove={() => removeLine(keyOf(line))}
                                />
                            ))}
                        </ul>
                    </section>
                ))}
                <Button type="button" disabled={!isReady} onClick={() => setShowSummary(true)}>
                    {t("take.review", { count: lines.length })}
                </Button>
            </aside>
            <SummarySheet
                open={showSummary}
                title={t("take.summary.title")}
                description={t("take.summary.description")}
                confirmLabel={t("take.summary.confirm")}
                backLabel={t("take.summary.back")}
                groups={groupByArea(lines).map(({ key, area, place, lines }) => ({
                    key,
                    title: receiptTitle(area, place, i18n.language),
                    rows: lines.map((line) => ({
                        key: keyOf(line),
                        name: localizedName(line.item, i18n.language),
                        amount: `${Number(line.amount).toLocaleString(i18n.language)} ${
                            line.measure === "pieces" ? t("take.pieces") : line.item.unit
                        }`,
                    })),
                }))}
                isSaving={mutation.isPending}
                onConfirm={confirm}
                onClose={() => setShowSummary(false)}
            />
        </div>
    );
}
