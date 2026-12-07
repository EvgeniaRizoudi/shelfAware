import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { localizedName } from "@/features/storage-areas/localizedName";
import { groupByArea, type ReceiptLine } from "./receipt";

type TakeSummarySheetProps = {
    open: boolean;
    lines: ReceiptLine[];
    isSaving: boolean;
    onConfirm: () => void;
    onClose: () => void;
};

export function TakeSummarySheet({
    open,
    lines,
    isSaving,
    onConfirm,
    onClose,
}: TakeSummarySheetProps) {
    const { t, i18n } = useTranslation();

    return (
        <Sheet open={open} onOpenChange={(open) => !open && onClose()}>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle className="font-bold">{t("take.summary.title")}</SheetTitle>
                    <SheetDescription>{t("take.summary.description")}</SheetDescription>
                </SheetHeader>
                <div className="flex flex-col gap-3 overflow-y-auto px-4">
                    {groupByArea(lines).map(({ area, lines }) => (
                        <section key={area.code}>
                            <h3 className="text-sm font-bold text-muted-foreground">
                                {localizedName(area, i18n.language)}
                            </h3>
                            <ul>
                                {lines.map((line) => (
                                    <li
                                        key={line.item.code}
                                        className="flex justify-between gap-3 border-b border-dashed py-2"
                                    >
                                        <span>{localizedName(line.item, i18n.language)}</span>
                                        <span className="font-semibold tabular-nums">
                                            {Number(line.amount).toLocaleString(i18n.language)}{" "}
                                            {line.measure === "pieces"
                                                ? t("take.pieces")
                                                : line.item.unit}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
                <SheetFooter>
                    <Button type="button" disabled={isSaving} onClick={onConfirm}>
                        {t("take.summary.confirm")}
                    </Button>
                    <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
                        {t("take.summary.back")}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
