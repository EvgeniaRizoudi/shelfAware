import { api } from "@/lib/api";
import type { components } from "@/lib/api-types";
import type { StorageArea } from "@/features/storage-areas/storageAreasApi";

export type TakeLine = components["schemas"]["TakeLineDto"];

export async function fetchTakeAreas() {
    const { data } = await api.get<StorageArea[]>("/api/takes/areas");
    return data;
}

export async function createTake(lines: TakeLine[]) {
    await api.post("/api/takes", { lines });
}
