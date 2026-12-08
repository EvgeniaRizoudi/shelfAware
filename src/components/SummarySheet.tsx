import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { SummaryList, type SummaryGroup } from "./SummaryList";

type SummarySheetProps = {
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

export function SummarySheet({
    open,
    title,
    description,
    confirmLabel,
    backLabel,
    groups,
    isSaving,
    onConfirm,
    onClose,
}: SummarySheetProps) {
    return (
        <Sheet open={open} onOpenChange={(open) => !open && onClose()}>
            <SheetContent>
                <SheetHeader>
                    <SheetTitle className="font-sans text-lg font-bold">{title}</SheetTitle>
                    <SheetDescription>{description}</SheetDescription>
                </SheetHeader>
                <div className="flex min-h-0 flex-col px-4">
                    <SummaryList groups={groups} />
                </div>
                <SheetFooter>
                    <Button type="button" disabled={isSaving} onClick={onConfirm}>
                        {confirmLabel}
                    </Button>
                    <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
                        {backLabel}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
