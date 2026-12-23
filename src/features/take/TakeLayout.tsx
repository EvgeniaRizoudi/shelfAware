import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Outlet, useLocation } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { receiptTitle } from "@/components/receiptTitle";
import { localizedName } from "@/features/storage-areas/localizedName";
import {
    addToLine,
    groupByArea,
    keyOf,
    lineError,
    newLine,
    packsInLine,
    toTakeLine,
    type ReceiptLine,
} from "./receipt";
import { PackQuestionDialog } from "./PackQuestionDialog";
import { ReceiptLineRow } from "./ReceiptLineRow";
import { createTake } from "./takeApi";
import type { TakeContext } from "./useTakeContext";

export function TakeLayout() {
    const { t, i18n } = useTranslation();
    const queryClient = useQueryClient();
    const [lines, setLines] = useState<ReceiptLine[]>([]);
    const [removed, setRemoved] = useState<{ line: ReceiptLine; index: number; page: string }>();
    const location = useLocation();
    // amounts the user wants to keep as single ones
    const [keptSingle, setKeptSingle] = useState<string[]>([]);
    const singleKey = (line: ReceiptLine) => `${keyOf(line)} ${line.amount}`;
    const packLine = lines.find(
        (line) => packsInLine(line) && !lineError(line) && !keptSingle.includes(singleKey(line)),
    );
    // the undo is offered only until the next move
    const undoable = removed?.page === location.key ? removed : undefined;

    const mutation = useMutation({
        mutationFn: createTake,
        onSuccess: () => {
            toast.success(t("take.saved"));
            setLines([]);
            setKeptSingle([]);
        },
        onError: () => toast.error(t("take.errors.notSaved")),
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["storage-areas"] });
        },
    });

    const [places, setPlaces] = useState<Record<string, string>>({});
    const context: TakeContext = {
        lines,
        places,
        choosePlace: (areaCode, place) => setPlaces((places) => ({ ...places, [areaCode]: place })),
        addItem: (item, area, place, scan) => {
            setRemoved(undefined);
            setLines((lines) => {
                const extra = newLine(item, area, place, scan);
                const same = lines.find((line) => keyOf(line) === keyOf(extra));
                if (!same) return [...lines, extra];
                return lines.map((line) => (line === same ? addToLine(line, extra) : line));
            });
        },
    };

    function changeLine(key: string, changes: Partial<ReceiptLine>) {
        setRemoved(undefined);
        setLines((lines) =>
            lines.map((line) => (keyOf(line) === key ? { ...line, ...changes } : line)),
        );
    }

    function removeLine(key: string) {
        const index = lines.findIndex((line) => keyOf(line) === key);
        setRemoved({ line: lines[index], index, page: location.key });
        setLines((lines) => lines.filter((line) => keyOf(line) !== key));
    }

    function undoRemove({ line, index }: { line: ReceiptLine; index: number }) {
        setRemoved(undefined);
        setLines((lines) => [...lines.slice(0, index), line, ...lines.slice(index)]);
    }

    function confirm() {
        setRemoved(undefined);
        mutation.mutate(lines.map(toTakeLine));
    }

    const isReady = lines.length > 0 && lines.every((line) => !lineError(line));

    return (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <Outlet context={context} />
            <aside className="flex flex-col gap-2 rounded-lg border bg-card p-4 shadow-sm">
                <h2 className="border-b border-dashed pb-2 text-base font-bold">
                    {t("take.receipt")}
                </h2>
                {lines.length === 0 && !undoable && (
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
                {undoable && (
                    <div role="status" className="flex items-center justify-between gap-2 py-2">
                        <p className="text-sm text-muted-foreground">
                            {t("take.removed", {
                                name: localizedName(undoable.line.item, i18n.language),
                            })}
                        </p>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => undoRemove(undoable)}
                        >
                            {t("take.undo")}
                        </Button>
                    </div>
                )}
                <Button type="button" disabled={!isReady || mutation.isPending} onClick={confirm}>
                    {t("take.confirm", { count: lines.length })}
                </Button>
            </aside>
            {packLine && (
                <PackQuestionDialog
                    line={packLine}
                    packs={packsInLine(packLine)}
                    onYes={() =>
                        changeLine(keyOf(packLine), {
                            measure: "packs",
                            amount: String(packsInLine(packLine)),
                        })
                    }
                    onNo={() => setKeptSingle((kept) => [...kept, singleKey(packLine)])}
                />
            )}
        </div>
    );
}
