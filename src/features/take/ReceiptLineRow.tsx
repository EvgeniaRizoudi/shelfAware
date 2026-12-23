import { useTranslation } from "react-i18next";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { QuantityStepper } from "@/components/QuantityStepper";
import { RunningLowButton } from "@/components/RunningLowButton";
import { localizedName } from "@/features/storage-areas/localizedName";
import { availableInUnit, lineError, otherMeasure, type ReceiptLine } from "./receipt";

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
                    <Trash2 />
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
                {line.measure === "packs" ? (
                    <span className="text-sm font-semibold">
                        {localizedName(line.item.purchaseUnit, i18n.language)}{" "}
                        {line.item.packageQuantity.toLocaleString(i18n.language)} {line.item.unit}
                    </span>
                ) : line.item.pieceWeight ? (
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
            <Button
                type="button"
                variant="link"
                className="h-auto w-fit p-0 text-sm"
                onClick={() =>
                    line.measure === "packs"
                        ? onChange({ measure: otherMeasure(line.item), amount: "" })
                        : onChange({ measure: "packs", amount: "1" })
                }
            >
                {line.measure === "packs" ? t("take.otherAmount") : t("take.wholePacks")}
            </Button>
            <RunningLowButton code={line.item.code} name={name} />
            {error && (
                <p id={errorId} className="text-xs text-destructive">
                    {t(error, { amount: available })}
                </p>
            )}
        </li>
    );
}
