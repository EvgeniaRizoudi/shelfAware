import { localizedName } from "./localizedName";
import type { StorageAreaItem } from "./storageAreasApi";

export type SortKey = "product" | "category" | "package" | "available" | "expiry";
export type SortDirection = "asc" | "desc";
export type SortState = { key: SortKey; direction: SortDirection } | null;

export const DEFAULT_SORT = { key: "expiry", direction: "asc" } as const;

export function nextSort(sort: SortState, key: SortKey): SortState {
    const current = sort ?? DEFAULT_SORT;
    if (current.key !== key) {
        return { key, direction: "asc" };
    }
    return current.direction === "asc" ? { key, direction: "desc" } : null;
}

function earliestExpiry(item: StorageAreaItem) {
    const dates = item.batches.flatMap((batch) => (batch.expiresOn ? [batch.expiresOn] : []));
    return dates.length > 0 ? dates.sort()[0] : null;
}

function packageLabel(item: StorageAreaItem, language: string) {
    return `${localizedName(item.purchaseUnit, language)} ${item.packageQuantity} ${item.unit}`;
}

export function sortItems(items: StorageAreaItem[], sort: SortState, language: string) {
    const text = (a: string, b: string) => a.localeCompare(b, language, { numeric: true });
    const byName = (a: StorageAreaItem, b: StorageAreaItem) =>
        text(localizedName(a, language), localizedName(b, language));

    sort = sort ?? DEFAULT_SORT;
    const sign = sort.direction === "asc" ? 1 : -1;
    const compare = (a: StorageAreaItem, b: StorageAreaItem) => {
        switch (sort.key) {
            case "product":
                return sign * byName(a, b);
            case "category":
                return (
                    sign *
                    text(localizedName(a.category, language), localizedName(b.category, language))
                );
            case "package":
                return sign * text(packageLabel(a, language), packageLabel(b, language));
            case "available":
                return sign * (a.available - b.available);
            case "expiry": {
                const dateA = earliestExpiry(a);
                const dateB = earliestExpiry(b);
                if (dateA === dateB) {
                    return 0;
                }
                if (dateA === null) {
                    return 1;
                }
                if (dateB === null) {
                    return -1;
                }
                return sign * dateA.localeCompare(dateB);
            }
        }
    };
    return [...items].sort((a, b) => compare(a, b) || byName(a, b));
}
