import type { StorageArea, StorageAreaItem } from "@/features/storage-areas/storageAreasApi";

export type Measure = "unit" | "pieces";

export type ReceiptLine = {
    item: StorageAreaItem;
    area: StorageArea;
    measure: Measure;
    amount: string;
};

export function newLine(item: StorageAreaItem, area: StorageArea): ReceiptLine {
    return { item, area, measure: item.pieceWeight ? "pieces" : "unit", amount: "" };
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
    const groups = new Map<string, { area: StorageArea; lines: ReceiptLine[] }>();
    for (const line of lines) {
        const group = groups.get(line.area.code) ?? { area: line.area, lines: [] };
        group.lines.push(line);
        groups.set(line.area.code, group);
    }
    return [...groups.values()];
}
