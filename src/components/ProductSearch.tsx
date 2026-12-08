import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ProductFilters } from "@/components/ProductFilters";
import { filterProducts } from "./productFilter";
import { ProductResults, type Product } from "./ProductResults";

type ProductSearchProps<T extends Product> = {
    items: T[];
    addedCodes: string[];
    onPick: (item: T) => void;
};

export function ProductSearch<T extends Product>({
    items,
    addedCodes,
    onPick,
}: ProductSearchProps<T>) {
    const { t } = useTranslation();
    const [search, setSearch] = useState("");
    const [categories, setCategories] = useState<string[]>([]);

    const results = filterProducts(items, search, categories);
    const isFiltering = search.trim() !== "" || categories.length > 0;

    return (
        <div className="flex flex-col gap-2">
            <ProductFilters
                items={items}
                search={search}
                categories={categories}
                onSearchChange={setSearch}
                onCategoriesChange={setCategories}
            />
            {isFiltering && results.length === 0 && (
                <p className="text-sm text-muted-foreground">{t("storageAreas.empty")}</p>
            )}
            {results.length > 0 && (
                <ProductResults items={results} addedCodes={addedCodes} onPick={onPick} />
            )}
        </div>
    );
}
