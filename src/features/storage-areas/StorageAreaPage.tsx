import { Fragment, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { NavLink, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { InputField } from "@/components/InputField";
import { MultiSelectField } from "@/components/MultiSelectField";
import { getAreaStyle } from "./areaStyles";
import { groupByCategory } from "./groupByCategory";
import { localizedName } from "./localizedName";
import { fetchStorageAreaItems, fetchStorageAreas } from "./storageAreasApi";

const SEARCH_DELAY_MS = 300;

export function StorageAreaPage() {
    const { t, i18n } = useTranslation();
    const { code = "" } = useParams();
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [onlyLow, setOnlyLow] = useState(false);
    const [categories, setCategories] = useState<string[]>([]);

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
    const groups = groupByCategory(
        onlyLow ? items.filter((item) => item.isLow) : items,
        i18n.language,
    );
    const selectedCategories = categories.filter((key) =>
        groups.some((group) => group.key === key),
    );
    const visibleGroups = groups.filter(
        (group) => selectedCategories.length === 0 || selectedCategories.includes(group.key),
    );
    const categoryOptions = groups.map((group) => ({
        value: group.key,
        label: `${group.name} (${group.items.length})`,
    }));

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
                <div className="grid w-full gap-x-4 sm:grid-cols-2 lg:max-w-2xl">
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
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("storageAreas.columns.product")}</TableHead>
                        <TableHead>{t("storageAreas.columns.package")}</TableHead>
                        <TableHead className="text-right">
                            {t("storageAreas.columns.available")}
                        </TableHead>
                        <TableHead />
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {!isPending && groups.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center text-muted-foreground">
                                {t("storageAreas.empty")}
                            </TableCell>
                        </TableRow>
                    )}
                    {visibleGroups.map((group) => (
                        <Fragment key={group.key}>
                            <TableRow className="bg-muted hover:bg-muted">
                                <TableCell colSpan={4} className="font-bold">
                                    {group.name}
                                </TableCell>
                            </TableRow>
                            {group.items.map((item) => (
                                <TableRow key={item.code}>
                                    <TableCell className="font-medium">
                                        {localizedName(item, i18n.language)}
                                    </TableCell>
                                    <TableCell>
                                        {localizedName(item.purchaseUnit, i18n.language)}{" "}
                                        {item.packageQuantity.toLocaleString(i18n.language)}{" "}
                                        {item.unit}
                                    </TableCell>
                                    <TableCell className="text-right font-semibold tabular-nums">
                                        {item.available.toLocaleString(i18n.language)}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {item.isLow && (
                                            <Badge className="h-6 bg-warning px-2.5 text-sm font-semibold text-warning-foreground">
                                                {t("storageAreas.low")}
                                            </Badge>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </Fragment>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
