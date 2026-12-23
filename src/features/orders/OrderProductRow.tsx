import { useTranslation } from "react-i18next";
import { Flag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { QuantityStepper } from "@/components/QuantityStepper";
import { useRunningLowCodes } from "@/features/running-low/useRunningLowCodes";
import { localizedName } from "@/features/storage-areas/localizedName";
import { isWholeQuantity, type CartLine } from "./cart";
import type { OrderItem } from "./ordersApi";

type OrderProductRowProps = {
    item: OrderItem;
    line: CartLine | undefined;
    onPick: () => void;
    onChange: (changes: Partial<CartLine>) => void;
};

export function OrderProductRow({ item, line, onPick, onChange }: OrderProductRowProps) {
    const { t, i18n } = useTranslation();
    const name = localizedName(item, i18n.language);
    const checked = line?.checked ?? false;
    const quantity = line?.quantity ?? String(item.quantity);
    const isInvalid = checked && !isWholeQuantity(quantity);
    const id = `order-line-${item.code}`;
    const { data: flagged } = useRunningLowCodes();

    return (
        <li className="flex flex-wrap items-center gap-3 border-b border-dashed px-1 py-3">
            <Checkbox
                id={id}
                className="size-5"
                checked={checked}
                onCheckedChange={(value) =>
                    value === true ? onPick() : onChange({ checked: false })
                }
            />
            <label htmlFor={id} className="min-w-40 flex-1">
                <span className="block font-semibold">{name}</span>
                <span className="block text-xs text-muted-foreground">
                    {localizedName(item.purchaseUnit, i18n.language)}{" "}
                    {item.packageQuantity.toLocaleString(i18n.language)} {item.unit}
                    {" · "}
                    {t("take.inStock", { amount: item.available.toLocaleString(i18n.language) })}
                </span>
            </label>
            {item.isLow && (
                <Badge className="h-6 bg-warning px-2.5 text-sm font-semibold text-warning-foreground">
                    {t("storageAreas.low")}
                </Badge>
            )}
            {flagged?.includes(item.code) && (
                <Badge variant="outline" className="h-6 px-2.5 text-sm font-semibold">
                    <Flag />
                    {t("runningLow.flagged")}
                </Badge>
            )}
            <QuantityStepper
                value={quantity}
                name={name}
                // changing the amount of a product also ticks it
                onChange={(quantity) => {
                    onPick();
                    onChange({ quantity });
                }}
                error={isInvalid}
                errorId={`${id}-error`}
            />
            {isInvalid && (
                <p id={`${id}-error`} className="w-full text-xs text-destructive">
                    {t("orders.wholePackages")}
                </p>
            )}
        </li>
    );
}
