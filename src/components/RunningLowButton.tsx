import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setRunningLow } from "@/features/running-low/runningLowApi";
import { useRunningLowCodes } from "@/features/running-low/useRunningLowCodes";
import { cn } from "@/lib/utils";

type RunningLowButtonProps = {
    code: string;
    name: string;
};

export function RunningLowButton({ code, name }: RunningLowButtonProps) {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const { data: codes } = useRunningLowCodes();
    const isFlagged = codes?.includes(code) ?? false;
    const label = isFlagged ? t("runningLow.flagged") : t("runningLow.flag");

    const mutation = useMutation({
        mutationFn: () => setRunningLow(code, !isFlagged),
        // waiting for both keeps the button off until it shows the new state
        onSettled: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: ["running-low"] }),
                queryClient.invalidateQueries({ queryKey: ["storage-areas", "order"] }),
            ]),
    });

    return (
        <Button
            type="button"
            variant="outline"
            className={cn(
                "h-9 w-fit px-3 text-sm font-medium",
                isFlagged && "border-2 border-warning bg-warning/15 hover:bg-warning/25",
            )}
            disabled={!codes || mutation.isPending}
            onClick={() => mutation.mutate()}
            aria-label={`${label}: ${name}`}
        >
            <Flag />
            {label}
        </Button>
    );
}
