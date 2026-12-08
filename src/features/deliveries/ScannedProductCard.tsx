import { useState } from "react";
import { useTranslation } from "react-i18next";
import { InputField } from "@/components/InputField";
import { QuantityStepper } from "@/components/QuantityStepper";
import { Button } from "@/components/ui/button";
import { localizedName } from "@/features/storage-areas/localizedName";
import type { Product } from "./deliveriesApi";

type ScannedProductCardProps = {
    barcode: string;
    product: Product;
    defaultAmount: number;
    onNext: (amount: number, count: number) => void;
    onDone: (amount: number, count: number) => void;
    onDifferent: () => void;
};

export function ScannedProductCard({
    barcode,
    product,
    defaultAmount,
    onNext,
    onDone,
    onDifferent,
}: ScannedProductCardProps) {
    const { t, i18n } = useTranslation();
    const [amount, setAmount] = useState(String(defaultAmount));
    const [count, setCount] = useState("1");
    const name = localizedName(product, i18n.language);
    const isAmountValid = Number(amount) > 0;
    const isCountValid = Number.isInteger(Number(count)) && Number(count) > 0;
    const isValid = isAmountValid && isCountValid;

    return (
        <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm">
            <div>
                <p className="text-lg font-semibold">{name}</p>
                <p className="text-sm text-muted-foreground">
                    {product.brand} · {localizedName(product.purchaseUnit, i18n.language)}{" "}
                    {product.packageQuantity.toLocaleString(i18n.language)} {product.unit}
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">{barcode}</p>
            </div>
            <InputField
                label={t("deliveries.amount", { unit: product.unit })}
                id="barcode-amount"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                error={isAmountValid ? undefined : t("validation.positive_number")}
            />
            <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium">{t("deliveries.howMany")}</span>
                <QuantityStepper
                    name={name}
                    value={count}
                    onChange={setCount}
                    error={!isCountValid}
                />
            </div>
            <div className="grid grid-cols-2 gap-2">
                <Button
                    type="button"
                    className="h-11"
                    disabled={!isValid}
                    onClick={() => onNext(Number(amount), Number(count))}
                >
                    {t("deliveries.okNext")}
                </Button>
                <Button
                    type="button"
                    variant="secondary"
                    className="h-11"
                    disabled={!isValid}
                    onClick={() => onDone(Number(amount), Number(count))}
                >
                    {t("deliveries.okDone")}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    className="col-span-2 h-11"
                    onClick={onDifferent}
                >
                    {t("deliveries.different")}
                </Button>
            </div>
        </div>
    );
}
