import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Navigate, NavLink, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { PlaceChoice } from "@/components/PlaceChoice";
import { ProductFilters } from "@/components/ProductFilters";
import { filterProducts } from "@/components/productFilter";
import { groupByHeading } from "@/components/groupByHeading";
import { getAreaStyle } from "@/features/storage-areas/areaStyles";
import { localizedName } from "@/features/storage-areas/localizedName";
import { lineKey } from "./cart";
import { OrderProductRow } from "./OrderProductRow";
import { fetchOrderAreas, fetchSuggestions, searchOrderItems } from "./ordersApi";
import { useNewOrderContext } from "./useNewOrderContext";

export function NewOrderAreaPage() {
    const { code = "" } = useParams();
    return <OrderRoom key={code} />;
}

function OrderRoom() {
    const { t, i18n } = useTranslation();
    const { code = "" } = useParams();
    const { lines, places, choosePlace, add, pick, change } = useNewOrderContext();
    const [search, setSearch] = useState("");
    const [categories, setCategories] = useState<string[]>([]);

    const { data: areas } = useQuery({
        queryKey: ["storage-areas", "order"],
        queryFn: fetchOrderAreas,
    });
    const area = areas?.find((area) => area.code === code);
    // with two choices nothing is loaded until one is picked
    const place = area?.places.length === 1 ? area.places[0].code : places[code];
    const { data: suggestions } = useQuery({
        queryKey: ["storage-areas", "order", code, place, "suggestions"],
        queryFn: () => fetchSuggestions(code, place),
        enabled: !!place,
    });
    const { data: products = [] } = useQuery({
        queryKey: ["storage-areas", "order", code, place, "products"],
        queryFn: () => searchOrderItems(code, "", place),
        enabled: !!place,
    });

    useEffect(() => {
        if (area && place && suggestions) add(suggestions, area, place);
    }, [area, place, suggestions, add]);

    if (areas && !area) return <Navigate to="/orders/new" replace />;
    if (!area) return <div />;

    const { icon: Icon, color } = getAreaStyle(code);
    const areaLines = lines.filter((line) => line.area.code === code && line.place === place);
    // one list: the suggestions and picked ones, or whatever the filters find
    const isFiltering = search.trim() !== "" || categories.length > 0;
    const shown = isFiltering
        ? filterProducts(products, search, categories)
        : areaLines.map((line) => line.item);
    const groups = groupByHeading(shown, i18n.language);

    return (
        <div className="flex flex-col gap-4">
            <NavLink
                to="/orders/new"
                end
                className="flex w-fit items-center gap-1 text-sm font-medium text-primary"
            >
                <ArrowLeft className="size-4" />
                {t("take.rooms")}
            </NavLink>
            <h1 className="flex items-center gap-2">
                <Icon className="size-6" style={{ color }} />
                {localizedName(area, i18n.language)}
            </h1>
            {area.places.length > 1 && (
                <PlaceChoice
                    label={t("orders.whichPlace")}
                    places={area.places}
                    value={place}
                    onChange={(place) => choosePlace(code, place)}
                />
            )}
            {place && (
                <ProductFilters
                    items={products}
                    search={search}
                    categories={categories}
                    onSearchChange={setSearch}
                    onCategoriesChange={setCategories}
                />
            )}
            {isFiltering && shown.length === 0 && (
                <p className="text-sm text-muted-foreground">{t("storageAreas.empty")}</p>
            )}
            {!isFiltering && suggestions && areaLines.length === 0 && (
                <p className="text-sm text-muted-foreground">{t("orders.noSuggestions")}</p>
            )}
            {place &&
                groups.map(([heading, items]) => (
                    <section key={heading}>
                        <h2 className="rounded-md bg-muted px-3 py-1 text-sm font-bold">
                            {heading}
                        </h2>
                        <ul>
                            {items.map((item) => (
                                <OrderProductRow
                                    key={lineKey(item.code, place)}
                                    item={item}
                                    line={areaLines.find((line) => line.item.code === item.code)}
                                    onPick={() => pick(item, area, place)}
                                    onChange={(changes) =>
                                        change(lineKey(item.code, place), changes)
                                    }
                                />
                            ))}
                        </ul>
                    </section>
                ))}
        </div>
    );
}
