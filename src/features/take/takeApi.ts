import { api } from "@/lib/api";
import type { components } from "@/lib/api-types";
import type { StorageAreaItem } from "@/features/storage-areas/storageAreasApi";

export type TakeArea = components["schemas"]["PlaceAreaDto"];
export type TakeLine = components["schemas"]["TakeLineDto"];

export async function fetchTakeAreas() {
    const { data } = await api.get<TakeArea[]>("/api/takes/areas");
    return data;
}

export async function fetchTakeItems(code: string, place: string) {
    const { data } = await api.get<StorageAreaItem[]>(`/api/takes/areas/${code}/items`, {
        params: { place },
    });
    return data;
}

export async function createTake(lines: TakeLine[]) {
    await api.post("/api/takes", { lines });
}
