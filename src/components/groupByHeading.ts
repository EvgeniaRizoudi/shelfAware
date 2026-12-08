import { localizedName } from "@/features/storage-areas/localizedName";

type Named = { nameEn: string; nameEl: string };

export function groupByHeading<T extends { category: Named; subcategory: Named }>(
    items: T[],
    language: string,
) {
    const groups = new Map<string, T[]>();
    for (const item of items) {
        const heading = `${localizedName(item.category, language)} · ${localizedName(item.subcategory, language)}`;
        groups.set(heading, [...(groups.get(heading) ?? []), item]);
    }
    return [...groups].sort(([a], [b]) => a.localeCompare(b, language));
}
