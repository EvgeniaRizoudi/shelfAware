import { localizedName } from "@/features/storage-areas/localizedName";

type Named = { nameEn: string; nameEl: string };

type PlaceArea = Named & { places: (Named & { code: string })[] };

// the place is named only when the room does not simply mean main storage
export function receiptTitle(area: PlaceArea, placeCode: string, language: string) {
    const name = localizedName(area, language);
    const place = area.places.find((place) => place.code === placeCode);
    if (!place || (area.places.length === 1 && place.code === "main")) return name;
    return `${name} · ${localizedName(place, language)}`;
}
