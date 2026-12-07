import { useTranslation } from "react-i18next";
import { Minus, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";
import { localizedName } from "@/features/storage-areas/localizedName";
import { availableInUnit, lineError, type ReceiptLine } from "./receipt";

type ReceiptLineRowProps = {
    line: ReceiptLine;
    onChange: (changes: Partial<ReceiptLine>) => void;
    onRemove: () => void;
};

export function ReceiptLineRow({ line, onChange, onRemove }: ReceiptLineRowProps) {
    const { t, i18n } = useTranslation();
    const name = localizedName(line.item, i18n.language);
    const error = line.amount === "" ? null : lineError(line);
    const available = `${availableInUnit(line.item).toLocaleString(i18n.language)} ${line.item.unit}`;
    const errorId = `take-error-${line.item.code}`;

    function step(by: number) {
        const next = Math.max(0, Math.round((Number(line.amount) + by) * 1000) / 1000);
        onChange({ amount: next === 0 ? "" : String(next) });
    }

    return (
        <li className="flex flex-col gap-2 border-b border-dashed py-3">
            <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="leading-tight font-semibold">{name}</p>
                    <p className="text-xs text-muted-foreground">
                        {t("take.inStock", { amount: available })}
                    </p>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={onRemove}
                    aria-label={t("take.remove", { name })}
                >
                    <X />
                </Button>
            </div>
            <div className="flex items-center justify-between gap-2">
                <ButtonGroup>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="size-11"
                        onClick={() => step(-1)}
                        aria-label={t("take.less", { name })}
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
                        value={line.amount}
                        onChange={(event) => onChange({ amount: event.target.value })}
                        aria-label={t("take.amount", { name })}
                        aria-invalid={!!error}
                        aria-describedby={error ? errorId : undefined}
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="size-11"
                        onClick={() => step(1)}
                        aria-label={t("take.more", { name })}
                    >
                        <Plus />
                    </Button>
                </ButtonGroup>
                {line.item.pieceWeight ? (
                    <ButtonGroup>
                        {(["pieces", "unit"] as const).map((measure) => (
                            <Button
                                key={measure}
                                type="button"
                                className="px-3 text-sm"
                                variant={line.measure === measure ? "default" : "outline"}
                                aria-pressed={line.measure === measure}
                                onClick={() => onChange({ measure, amount: "" })}
                            >
                                {measure === "pieces" ? t("take.pieces") : line.item.unit}
                            </Button>
                        ))}
                    </ButtonGroup>
                ) : (
                    <span className="min-w-8 text-sm font-semibold">{line.item.unit}</span>
                )}
            </div>
            {error && (
                <p id={errorId} className="text-xs text-destructive">
                    {t(error, { amount: available })}
                </p>
            )}
        </li>
    );
}
