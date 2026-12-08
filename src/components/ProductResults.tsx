import { Check, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { groupByHeading } from "./groupByHeading";
import { localizedName } from "@/features/storage-areas/localizedName";

type Named = { nameEn: string; nameEl: string };

export type Product = Named & {
    code: string;
    category: Named;
    subcategory: Named;
    purchaseUnit: Named;
    packageQuantity: number;
    unit: string;
};

type ProductResultsProps<T extends Product> = {
    items: T[];
    addedCodes: string[];
    onPick: (item: T) => void;
};

export function ProductResults<T extends Product>({
    items,
    addedCodes,
    onPick,
}: ProductResultsProps<T>) {
    const { t, i18n } = useTranslation();
    const groups = groupByHeading(items, i18n.language);

    return (
        <div className="flex max-h-96 flex-col gap-2 overflow-y-auto rounded-lg border bg-card p-2">
            {groups.map(([heading, items]) => (
                <section key={heading}>
                    <h2 className="px-2 py-1 text-xs font-bold text-muted-foreground">{heading}</h2>
                    <ul>
                        {items.map((item) => {
                            const isAdded = addedCodes.includes(item.code);
                            return (
                                <li key={item.code}>
                                    <button
                                        type="button"
                                        disabled={isAdded}
                                        onClick={() => onPick(item)}
                                        className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left hover:bg-muted disabled:text-muted-foreground disabled:hover:bg-transparent"
                                    >
                                        <span>
                                            <span className="block font-medium">
                                                {localizedName(item, i18n.language)}
                                            </span>
                                            <span className="block text-xs text-muted-foreground">
                                                {localizedName(item.purchaseUnit, i18n.language)}{" "}
                                                {item.packageQuantity.toLocaleString(i18n.language)}{" "}
                                                {item.unit}
                                            </span>
                                        </span>
                                        {isAdded ? (
                                            <span className="flex items-center gap-1 text-sm">
                                                <Check className="size-4" />
                                                {t("take.added")}
                                            </span>
                                        ) : (
                                            <Plus className="size-5 shrink-0 text-primary" />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
        </div>
    );
}
