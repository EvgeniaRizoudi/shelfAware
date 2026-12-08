import type { StorageAreaItem } from "@/features/storage-areas/storageAreasApi";
import type { TakeArea } from "./takeApi";

export type Measure = "unit" | "pieces";

export type ReceiptLine = {
    item: StorageAreaItem;
    area: TakeArea;
    place: string;
    measure: Measure;
    amount: string;
};

export function keyOf(line: ReceiptLine) {
    return `${line.item.code} ${line.place}`;
}

export function newLine(item: StorageAreaItem, area: TakeArea, place: string): ReceiptLine {
    return { item, area, place, measure: item.pieceWeight ? "pieces" : "unit", amount: "" };
}

export function availableInUnit(item: StorageAreaItem) {
    return Math.round(item.available * item.packageQuantity * 1000) / 1000;
}

export function lineError(line: ReceiptLine) {
    const amount = Number(line.amount);
    if (!(amount > 0)) return "take.errors.amount";
    if (line.measure === "pieces" && !Number.isInteger(amount)) return "take.errors.wholePieces";
    const inUnit = line.measure === "pieces" ? amount * (line.item.pieceWeight ?? 0) : amount;
    if (inUnit > availableInUnit(line.item) + 0.001) return "take.errors.notEnough";
    return null;
}

export function groupByArea(lines: ReceiptLine[]) {
    const groups = new Map<
        string,
        { key: string; area: TakeArea; place: string; lines: ReceiptLine[] }
    >();
    for (const line of lines) {
        const key = `${line.area.code} ${line.place}`;
        const group = groups.get(key) ?? { key, area: line.area, place: line.place, lines: [] };
        group.lines.push(line);
        groups.set(key, group);
    }
    return [...groups.values()];
}
