import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Navigate, NavLink, useParams } from "react-router";
import { ArrowLeft, Check, Plus } from "lucide-react";
import { InputField } from "@/components/InputField";
import { getAreaStyle } from "@/features/storage-areas/areaStyles";
import { localizedName } from "@/features/storage-areas/localizedName";
import { fetchStorageAreaItems } from "@/features/storage-areas/storageAreasApi";
import { fetchTakeAreas } from "./takeApi";
import { useTakeContext } from "./useTakeContext";

const SEARCH_DELAY_MS = 300;

export function TakeAreaPage() {
    const { t, i18n } = useTranslation();
    const { code = "" } = useParams();
    const { codes, addItem } = useTakeContext();
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => setSearch(searchInput.trim()), SEARCH_DELAY_MS);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const { data: areas } = useQuery({
        queryKey: ["storage-areas", "take"],
        queryFn: fetchTakeAreas,
    });
    const { data: items = [], isSuccess } = useQuery({
        queryKey: ["storage-areas", code, "items", search],
        queryFn: () => fetchStorageAreaItems(code, search),
        enabled: search !== "",
    });

    const area = areas?.find((area) => area.code === code);
    if (areas && !area) return <Navigate to="/take" replace />;
    if (!area) return <div />;

    const { icon: Icon, color } = getAreaStyle(code);
    const showResults = searchInput.trim() !== "" && search !== "";

    return (
        <div className="flex flex-col gap-4">
            <NavLink
                to="/take"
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
            <InputField
                label={t("take.search")}
                id="take-search"
                type="search"
                autoComplete="off"
                autoFocus
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
            />
            {showResults && isSuccess && items.length === 0 && (
                <p className="text-sm text-muted-foreground">{t("storageAreas.empty")}</p>
            )}
            {showResults && (
                <ul className="flex flex-col gap-1">
                    {items.map((item) => {
                        const isAdded = codes.includes(item.code);
                        return (
                            <li key={item.code}>
                                <button
                                    type="button"
                                    disabled={isAdded}
                                    onClick={() => addItem(item, area)}
                                    className="flex w-full items-center justify-between gap-3 rounded-lg border bg-card px-4 py-3 text-left hover:border-primary disabled:bg-muted disabled:hover:border-border"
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
            )}
        </div>
    );
}
