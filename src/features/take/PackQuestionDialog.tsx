import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { localizedName } from "@/features/storage-areas/localizedName";
import type { ReceiptLine } from "./receipt";

type PackQuestionDialogProps = {
    line: ReceiptLine;
    packs: number;
    onYes: () => void;
    onNo: () => void;
};

export function PackQuestionDialog({ line, packs, onYes, onNo }: PackQuestionDialogProps) {
    const { t, i18n } = useTranslation();
    const amount = `${line.amount} ${line.item.unit}`;

    return (
        <Dialog open onOpenChange={(open) => !open && onNo()}>
            <DialogContent className="sm:max-w-md" showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle className="font-sans text-lg font-bold">
                        {t("take.pack.title", { count: packs })}
                    </DialogTitle>
                    <DialogDescription>
                        {t("take.pack.description", {
                            amount,
                            name: localizedName(line.item, i18n.language),
                            count: packs,
                        })}
                    </DialogDescription>
                </DialogHeader>
                <p className="text-center text-lg font-semibold tabular-nums">
                    {line.item.packBarcode}
                </p>
                <DialogFooter>
                    <Button type="button" onClick={onYes}>
                        {t("take.pack.yes", { count: packs })}
                    </Button>
                    <Button type="button" variant="outline" onClick={onNo}>
                        {t("take.pack.no", { amount })}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
