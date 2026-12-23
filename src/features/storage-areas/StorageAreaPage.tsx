import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { NavLink, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { InputField } from "@/components/InputField";
import { MultiSelectField } from "@/components/MultiSelectField";
import { RunningLowButton } from "@/components/RunningLowButton";
import { SelectField } from "@/components/SelectField";
import { SortableTableHead } from "@/components/SortableTableHead";
import { getAreaStyle } from "./areaStyles";
import { getCategoryStyle } from "./categoryStyles";
import {
    DEFAULT_SORT,
    nextSort,
    sortItems,
    type SortDirection,
    type SortKey,
    type SortState,
} from "./sortItems";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { localizedName } from "./localizedName";
import { fetchStorageAreaItems, fetchStorageAreas } from "./storageAreasApi";

const SEARCH_DELAY_MS = 300;

export function StorageAreaPage() {
    const { t, i18n } = useTranslation();
    const { code = "" } = useParams();
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [onlyLow, setOnlyLow] = useState(true);
    const [categories, setCategories] = useState<string[]>([]);
    const [sort, setSort] = useState<SortState>(null);

    useEffect(() => {
        const timer = setTimeout(() => setSearch(searchInput.trim()), SEARCH_DELAY_MS);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const { data: areas = [] } = useQuery({
        queryKey: ["storage-areas"],
        queryFn: fetchStorageAreas,
    });
    const { data: items = [], isPending } = useQuery({
        queryKey: ["storage-areas", code, "items", search],
        queryFn: () => fetchStorageAreaItems(code, search),
    });

    const area = areas.find((area) => area.code === code);
    const { icon: Icon, color } = getAreaStyle(code);
    const shownItems = onlyLow ? items.filter((item) => item.isLow) : items;
    const categoryOptions = [
        ...new Map(shownItems.map((item) => [item.category.nameEn, item.category])).values(),
    ]
        .map((category) => {
            const { icon: Icon, color } = getCategoryStyle(category.nameEn);
            return {
                value: category.nameEn,
                icon: <Icon className="size-4 shrink-0" style={{ color }} />,
                label: `${localizedName(category, i18n.language)} (${
                    shownItems.filter((item) => item.category.nameEn === category.nameEn).length
                })`,
            };
        })
        .sort((a, b) => a.label.localeCompare(b.label, i18n.language));
    const selectedCategories = categories.filter((key) =>
        categoryOptions.some((option) => option.value === key),
    );
    const visibleItems = sortItems(
        shownItems.filter(
            (item) =>
                selectedCategories.length === 0 ||
                selectedCategories.includes(item.category.nameEn),
        ),
        sort,
        i18n.language,
    );
    const activeSort = sort ?? DEFAULT_SORT;
    const sortOptions = (
        [
            ["product", t("storageAreas.columns.product")],
            ["category", t("storageAreas.category")],
            ["package", t("storageAreas.columns.package")],
            ["available", t("storageAreas.columns.available")],
            ["expiry", t("storageAreas.columns.expiry")],
        ] as const
    ).flatMap(([key, label]) => [
        { value: `${key} asc`, label: `${label} ↑` },
        { value: `${key} desc`, label: `${label} ↓` },
    ]);

    function chooseSort(value: string) {
        const [key, direction] = value.split(" ") as [SortKey, SortDirection];
        setSort({ key, direction });
    }

    const directionOf = (key: SortKey) => (activeSort.key === key ? activeSort.direction : null);

    return (
        <div className="flex flex-col gap-4">
            <NavLink
                to="/storage-areas"
                end
                className="flex w-fit items-center gap-1 text-sm font-medium text-primary"
            >
                <ArrowLeft className="size-4" />
                {t("storageAreas.title")}
            </NavLink>
            {area && (
                <div>
                    <h1 className="flex items-center gap-2">
                        <Icon className="size-6" style={{ color }} />
                        {localizedName(area, i18n.language)}
                    </h1>
                    <p className="text-sm text-muted-foreground">{area.temperatureGuidance}</p>
                </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <ButtonGroup>
                    <Button
                        type="button"
                        variant={onlyLow ? "outline" : "default"}
                        aria-pressed={!onlyLow}
                        onClick={() => setOnlyLow(false)}
                    >
                        {t("storageAreas.allProducts")}
                    </Button>
                    <Button
                        type="button"
                        variant={onlyLow ? "default" : "outline"}
                        aria-pressed={onlyLow}
                        onClick={() => setOnlyLow(true)}
                    >
                        {t("storageAreas.low")}
                    </Button>
                </ButtonGroup>
                <div className="grid w-full grid-cols-1 gap-x-4 sm:grid-cols-2 lg:max-w-2xl">
                    <MultiSelectField
                        label={t("storageAreas.category")}
                        id="storage-category"
                        value={selectedCategories}
                        onValueChange={setCategories}
                        options={categoryOptions}
                        placeholder={t("storageAreas.allCategories")}
                    />
                    <InputField
                        label={t("storageAreas.search")}
                        id="storage-search"
                        type="search"
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                    />
                </div>
            </div>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="size-5 rounded-full border-[3px] border-warning" />
                {t("storageAreas.low")}
            </p>
            {/* cards have no column headers to sort by */}
            <div className="md:hidden">
                <SelectField
                    label={t("storageAreas.sortBy")}
                    id="storage-sort"
                    value={`${activeSort.key} ${activeSort.direction}`}
                    onValueChange={chooseSort}
                    options={sortOptions}
                    clearable={false}
                />
            </div>
            <Table className="table-cards table-fixed">
                <TableHeader>
                    <TableRow>
                        <SortableTableHead
                            className="w-[28%]"
                            label={t("storageAreas.columns.product")}
                            direction={directionOf("product")}
                            onSort={() => setSort(nextSort(sort, "product"))}
                        />
                        <SortableTableHead
                            className="w-[24%] px-6"
                            label={t("storageAreas.category")}
                            direction={directionOf("category")}
                            onSort={() => setSort(nextSort(sort, "category"))}
                        />
                        <SortableTableHead
                            className="w-[14%] px-6"
                            label={t("storageAreas.columns.package")}
                            direction={directionOf("package")}
                            onSort={() => setSort(nextSort(sort, "package"))}
                        />
                        <SortableTableHead
                            className="w-[14%] px-6"
                            label={t("storageAreas.columns.available")}
                            direction={directionOf("available")}
                            onSort={() => setSort(nextSort(sort, "available"))}
                        />
                        <SortableTableHead
                            className="w-[20%] px-6"
                            label={t("storageAreas.columns.expiry")}
                            direction={directionOf("expiry")}
                            onSort={() => setSort(nextSort(sort, "expiry"))}
                        />
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {!isPending && visibleItems.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground">
                                {t("storageAreas.empty")}
                            </TableCell>
                        </TableRow>
                    )}
                    {visibleItems.map((item) => {
                        const { icon: CategoryIcon, color } = getCategoryStyle(
                            item.category.nameEn,
                        );
                        const categoryName = localizedName(item.category, i18n.language);
                        return (
                            <TableRow key={item.code}>
                                <TableCell
                                    data-label={t("storageAreas.columns.product")}
                                    className="font-medium"
                                >
                                    <div className="flex flex-col items-start gap-2">
                                        {localizedName(item, i18n.language)}
                                        <RunningLowButton
                                            code={item.code}
                                            name={localizedName(item, i18n.language)}
                                        />
                                    </div>
                                </TableCell>
                                <TableCell data-label={t("storageAreas.category")} className="px-6">
                                    <Badge
                                        variant="outline"
                                        title={categoryName}
                                        className="h-6 max-w-full border-transparent px-0 text-sm"
                                    >
                                        <CategoryIcon style={{ color }} />
                                        <span className="truncate">{categoryName}</span>
                                    </Badge>
                                </TableCell>
                                <TableCell
                                    data-label={t("storageAreas.columns.package")}
                                    className="px-6"
                                >
                                    {localizedName(item.purchaseUnit, i18n.language)}{" "}
                                    {item.packageQuantity.toLocaleString(i18n.language)} {item.unit}
                                </TableCell>
                                <TableCell
                                    data-label={t("storageAreas.columns.available")}
                                    className="px-6 font-semibold tabular-nums"
                                >
                                    <span
                                        className={cn(
                                            "inline-flex h-9 min-w-9 items-center justify-center rounded-full border-[3px] border-transparent px-1.5",
                                            item.isLow && "border-warning",
                                        )}
                                    >
                                        {item.available.toLocaleString(i18n.language)}
                                        {item.isLow && (
                                            <span className="sr-only">
                                                {" "}
                                                ({t("storageAreas.low")})
                                            </span>
                                        )}
                                    </span>
                                </TableCell>
                                <TableCell
                                    data-label={t("storageAreas.columns.expiry")}
                                    className="px-6 tabular-nums"
                                >
                                    <div>
                                        {item.batches.every((batch) => !batch.expiresOn) && "-"}
                                        {item.batches.map(
                                            (batch) =>
                                                batch.expiresOn && (
                                                    <div
                                                        key={batch.expiresOn}
                                                        className="flex flex-wrap items-center gap-x-2"
                                                    >
                                                        {batch.isExpired && (
                                                            <Badge className="h-6 bg-[#C8102E] px-2.5 text-sm font-semibold text-white">
                                                                {t("storageAreas.expired")}
                                                            </Badge>
                                                        )}
                                                        {formatDate(batch.expiresOn, i18n.language)}
                                                        {item.batches.length > 1 &&
                                                            ` (${batch.quantity.toLocaleString(i18n.language)})`}
                                                    </div>
                                                ),
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}
