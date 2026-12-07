import { localizedName } from "./localizedName";
import type { StorageAreaItem } from "./storageAreasApi";

export type CategoryGroup = { key: string; name: string; items: StorageAreaItem[] };

export function groupByCategory(items: StorageAreaItem[], language: string): CategoryGroup[] {
    const groups = new Map<string, CategoryGroup>();
    for (const item of items) {
        const key = item.category.nameEn;
        const group = groups.get(key) ?? {
            key,
            name: localizedName(item.category, language),
            items: [],
        };
        group.items.push(item);
        groups.set(key, group);
    }

    const byName = (a: string, b: string) => a.localeCompare(b, language);
    return [...groups.values()]
        .sort((a, b) => byName(a.name, b.name))
        .map((group) => ({
            ...group,
            items: group.items.sort((a, b) =>
                byName(localizedName(a, language), localizedName(b, language)),
            ),
        }));
}
