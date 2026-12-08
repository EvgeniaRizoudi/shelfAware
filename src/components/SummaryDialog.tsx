import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { SummaryList, type SummaryGroup } from "./SummaryList";

type SummaryDialogProps = {
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    backLabel: string;
    groups: SummaryGroup[];
    isSaving: boolean;
    onConfirm: () => void;
    onClose: () => void;
};

export function SummaryDialog({
    open,
    title,
    description,
    confirmLabel,
    backLabel,
    groups,
    isSaving,
    onConfirm,
    onClose,
}: SummaryDialogProps) {
    return (
        <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
            <DialogContent
                className="flex max-h-[85vh] flex-col sm:max-w-md"
                showCloseButton={false}
            >
                <DialogHeader>
                    <DialogTitle className="font-sans text-lg font-bold">{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <div className="flex min-h-0 flex-col">
                    <SummaryList groups={groups} />
                </div>
                <DialogFooter>
                    <Button type="button" disabled={isSaving} onClick={onConfirm}>
                        {confirmLabel}
                    </Button>
                    <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
                        {backLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
