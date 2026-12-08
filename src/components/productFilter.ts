type Named = { nameEn: string; nameEl: string };

type Searchable = Named & { category: Named; subcategory: Named };

// lower case and without accents, so "αλευρι" finds "Αλεύρι"
function plain(text: string) {
    return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function filterProducts<T extends Searchable>(
    items: T[],
    search: string,
    categories: string[],
) {
    const wanted = plain(search.trim());
    if (!wanted && categories.length === 0) return [];
    return items.filter(
        (item) =>
            (categories.length === 0 || categories.includes(item.category.nameEn)) &&
            [item, item.category, item.subcategory].some(
                (named) =>
                    plain(named.nameEn).includes(wanted) || plain(named.nameEl).includes(wanted),
            ),
    );
}
