import { useState } from "react";
import { useTranslation } from "react-i18next";
import { InputField } from "@/components/InputField";
import { QuantityStepper } from "@/components/QuantityStepper";
import { Button } from "@/components/ui/button";
import { daysFromToday } from "@/lib/dates";
import { localizedName } from "@/features/storage-areas/localizedName";
import type { Product } from "./deliveriesApi";

const QUICK_DAYS = [3, 7, 30];

type ScannedProductCardProps = {
    barcode: string;
    product: Product;
    defaultAmount: number;
    scannedExpiry?: string;
    onNext: (amount: number, count: number, expiresOn?: string) => void;
    onDone: (amount: number, count: number, expiresOn?: string) => void;
    onDifferent: () => void;
};

export function ScannedProductCard({
    barcode,
    product,
    defaultAmount,
    scannedExpiry,
    onNext,
    onDone,
    onDifferent,
}: ScannedProductCardProps) {
    const { t, i18n } = useTranslation();
    const [amount, setAmount] = useState(String(defaultAmount));
    const [count, setCount] = useState("1");
    const expires = product.shelfLifeDays !== null;
    const [expiresOn, setExpiresOn] = useState(
        () => scannedExpiry ?? daysFromToday(product.shelfLifeDays ?? 0),
    );
    // an empty date falls back to the default in the backend
    const expiry = expires ? expiresOn || undefined : undefined;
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
            {expires && (
                <div className="flex flex-col gap-2">
                    <div className="grid grid-cols-3 gap-2">
                        {QUICK_DAYS.map((days) => (
                            <Button
                                key={days}
                                type="button"
                                variant={expiresOn === daysFromToday(days) ? "default" : "outline"}
                                aria-pressed={expiresOn === daysFromToday(days)}
                                className="h-11"
                                onClick={() => setExpiresOn(daysFromToday(days))}
                            >
                                {t("deliveries.inDays", { days })}
                            </Button>
                        ))}
                    </div>
                    <InputField
                        label={t("deliveries.expiry")}
                        id="expiry-date"
                        type="date"
                        value={expiresOn}
                        onChange={(event) => setExpiresOn(event.target.value)}
                    />
                </div>
            )}
            <div className="grid grid-cols-2 gap-2">
                <Button
                    type="button"
                    className="h-11"
                    disabled={!isValid}
                    onClick={() => onNext(Number(amount), Number(count), expiry)}
                >
                    {t("deliveries.okNext")}
                </Button>
                <Button
                    type="button"
                    variant="secondary"
                    className="h-11"
                    disabled={!isValid}
                    onClick={() => onDone(Number(amount), Number(count), expiry)}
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
