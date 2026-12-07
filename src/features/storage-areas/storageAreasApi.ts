import { api } from "@/lib/api";
import type { components } from "@/lib/api-types";

export type StorageArea = components["schemas"]["StorageAreaDto"];
export type StorageAreaItem = components["schemas"]["StorageAreaItemDto"];

export async function fetchStorageAreas() {
    const { data } = await api.get<StorageArea[]>("/api/storage-areas");
    return data;
}

export async function fetchStorageAreaItems(code: string, search: string) {
    const { data } = await api.get<StorageAreaItem[]>(`/api/storage-areas/${code}/items`, {
        params: { search: search || undefined },
    });
    return data;
}
