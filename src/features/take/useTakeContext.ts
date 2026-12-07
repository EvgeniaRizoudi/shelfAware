import { useOutletContext } from "react-router";
import type { StorageArea, StorageAreaItem } from "@/features/storage-areas/storageAreasApi";

export type TakeContext = {
    codes: string[];
    addItem: (item: StorageAreaItem, area: StorageArea) => void;
};

export function useTakeContext() {
    return useOutletContext<TakeContext>();
}
