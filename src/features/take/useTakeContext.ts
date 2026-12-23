import { useOutletContext } from "react-router";
import type { StorageAreaItem } from "@/features/storage-areas/storageAreasApi";
import type { ReceiptLine, Scan } from "./receipt";
import type { TakeArea } from "./takeApi";

export type TakeContext = {
    lines: ReceiptLine[];
    places: Record<string, string>;
    choosePlace: (areaCode: string, place: string) => void;
    addItem: (item: StorageAreaItem, area: TakeArea, place: string, scan?: Scan) => void;
};

export function useTakeContext() {
    return useOutletContext<TakeContext>();
}
