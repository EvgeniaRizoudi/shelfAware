import { useTranslation } from "react-i18next";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";

type QuantityStepperProps = {
    value: string;
    name: string;
    onChange: (value: string) => void;
    error?: boolean;
    errorId?: string;
};

export function QuantityStepper({ value, name, onChange, error, errorId }: QuantityStepperProps) {
    const { t } = useTranslation();

    function step(by: number) {
        const next = Math.max(0, Math.round((Number(value) + by) * 1000) / 1000);
        onChange(next === 0 ? "" : String(next));
    }

    return (
        <ButtonGroup>
            <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-11"
                onClick={() => step(-1)}
                aria-label={t("quantity.less", { name })}
            >
                <Minus />
            </Button>
            <Input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                placeholder="0"
                className="w-16 [appearance:textfield] text-center font-semibold tabular-nums [&::-webkit-inner-spin-button]:appearance-none"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-label={t("quantity.amount", { name })}
                aria-invalid={!!error}
                aria-describedby={error ? errorId : undefined}
            />
            <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-11"
                onClick={() => step(1)}
                aria-label={t("quantity.more", { name })}
            >
                <Plus />
            </Button>
        </ButtonGroup>
    );
}
