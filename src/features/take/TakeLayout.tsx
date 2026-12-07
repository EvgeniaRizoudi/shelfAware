import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { localizedName } from "@/features/storage-areas/localizedName";
import { groupByArea, lineError, newLine, type ReceiptLine } from "./receipt";
import { ReceiptLineRow } from "./ReceiptLineRow";
import { createTake } from "./takeApi";
import { TakeSummarySheet } from "./TakeSummarySheet";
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

    const context: TakeContext = {
        codes: lines.map((line) => line.item.code),
        addItem: (item, area) => setLines((lines) => [...lines, newLine(item, area)]),
    };

    function changeLine(code: string, changes: Partial<ReceiptLine>) {
        setLines((lines) =>
            lines.map((line) => (line.item.code === code ? { ...line, ...changes } : line)),
        );
    }

    function removeLine(code: string) {
        setLines((lines) => lines.filter((line) => line.item.code !== code));
    }

    function confirm() {
        mutation.mutate(
            lines.map((line) => ({
                code: line.item.code,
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
                {groupByArea(lines).map(({ area, lines }) => (
                    <section key={area.code}>
                        <h3 className="pt-2 text-sm font-bold text-muted-foreground">
                            {localizedName(area, i18n.language)}
                        </h3>
                        <ul>
                            {lines.map((line) => (
                                <ReceiptLineRow
                                    key={line.item.code}
                                    line={line}
                                    onChange={(changes) => changeLine(line.item.code, changes)}
                                    onRemove={() => removeLine(line.item.code)}
                                />
                            ))}
                        </ul>
                    </section>
                ))}
                <Button type="button" disabled={!isReady} onClick={() => setShowSummary(true)}>
                    {t("take.review", { count: lines.length })}
                </Button>
            </aside>
            <TakeSummarySheet
                open={showSummary}
                lines={lines}
                isSaving={mutation.isPending}
                onConfirm={confirm}
                onClose={() => setShowSummary(false)}
            />
        </div>
    );
}
