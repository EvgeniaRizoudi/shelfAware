export function localizedName(value: { nameEn: string; nameEl: string }, language: string) {
    return language.startsWith("el") ? value.nameEl : value.nameEn;
}
