import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { QuantityStepper } from "@/components/QuantityStepper";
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
    const errorId = `take-error-${line.item.code}-${line.place}`;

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
                <QuantityStepper
                    value={line.amount}
                    name={name}
                    onChange={(amount) => onChange({ amount })}
                    error={!!error}
                    errorId={errorId}
                />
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
