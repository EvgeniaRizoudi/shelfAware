import { useTranslation } from "react-i18next";
import { InputField } from "@/components/InputField";
import { MultiSelectField } from "@/components/MultiSelectField";
import { localizedName } from "@/features/storage-areas/localizedName";

type Category = { nameEn: string; nameEl: string };

type ProductFiltersProps = {
    items: { category: Category }[];
    search: string;
    categories: string[];
    onSearchChange: (search: string) => void;
    onCategoriesChange: (categories: string[]) => void;
};

export function ProductFilters({
    items,
    search,
    categories,
    onSearchChange,
    onCategoriesChange,
}: ProductFiltersProps) {
    const { t, i18n } = useTranslation();
    const options = [...new Map(items.map((item) => [item.category.nameEn, item.category]))]
        .map(([value, category]) => ({ value, label: localizedName(category, i18n.language) }))
        .sort((a, b) => a.label.localeCompare(b.label, i18n.language));

    return (
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <MultiSelectField
                label={t("storageAreas.category")}
                id="product-category"
                value={categories}
                onValueChange={onCategoriesChange}
                options={options}
                placeholder={t("storageAreas.allCategories")}
            />
            <InputField
                label={t("take.search")}
                id="product-search"
                type="search"
                autoComplete="off"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
            />
        </div>
    );
}
