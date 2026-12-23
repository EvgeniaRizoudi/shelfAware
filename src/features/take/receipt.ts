import type { StorageAreaItem } from "@/features/storage-areas/storageAreasApi";
import type { TakeArea } from "./takeApi";

export type Measure = "packs" | "unit" | "pieces";

export type ReceiptLine = {
    item: StorageAreaItem;
    area: TakeArea;
    place: string;
    measure: Measure;
    amount: string;
    expiresOn?: string;
};

export function keyOf(line: ReceiptLine) {
    return `${line.item.code} ${line.place}`;
}

export type Scan = { amount: number; expiresOn?: string };

// a pack is the default, kg or pieces only when the cook asks for another amount
export function newLine(
    item: StorageAreaItem,
    area: TakeArea,
    place: string,
    scan?: Scan,
): ReceiptLine {
    const line = { item, area, place, expiresOn: scan?.expiresOn };
    const packs = scan ? scan.amount / item.packageQuantity : 1;
    if (Number.isInteger(packs) && packs > 0) {
        return { ...line, measure: "packs", amount: String(packs) };
    }
    return { ...line, measure: "unit", amount: String(scan?.amount ?? "") };
}

export function otherMeasure(item: StorageAreaItem): Measure {
    return item.pieceWeight ? "pieces" : "unit";
}

export function availableInUnit(item: StorageAreaItem) {
    return Math.round(item.available * item.packageQuantity * 1000) / 1000;
}

export function amountInUnit(line: ReceiptLine) {
    const amount = Number(line.amount);
    if (line.measure === "packs") return amount * line.item.packageQuantity;
    if (line.measure === "pieces") return amount * (line.item.pieceWeight ?? 0);
    return amount;
}

// the same product stays on one line, whatever measure either side uses
export function addToLine(line: ReceiptLine, extra: ReceiptLine): ReceiptLine {
    if (line.measure === extra.measure) {
        const amount = Number(line.amount) + Number(extra.amount);
        return { ...line, amount: String(Math.round(amount * 1000) / 1000) };
    }
    const total = amountInUnit(line) + amountInUnit(extra);
    return { ...line, measure: "unit", amount: String(Math.round(total * 1000) / 1000) };
}

// single ones that add up to whole packs, for items that have a pack barcode
export function packsInLine(line: ReceiptLine) {
    if (line.measure !== "unit" || !line.item.packBarcode || line.item.packageQuantity <= 1) {
        return 0;
    }
    const packs = Number(line.amount) / line.item.packageQuantity;
    return Number.isInteger(packs) && packs > 0 ? packs : 0;
}

export function lineError(line: ReceiptLine) {
    const amount = Number(line.amount);
    if (!(amount > 0)) return "take.errors.amount";
    if (line.measure === "packs" && !Number.isInteger(amount)) return "take.errors.wholePacks";
    if (line.measure === "pieces" && !Number.isInteger(amount)) return "take.errors.wholePieces";
    if (amountInUnit(line) > availableInUnit(line.item) + 0.001) return "take.errors.notEnough";
    return null;
}

export function toTakeLine(line: ReceiptLine) {
    const isPieces = line.measure === "pieces";
    const amount = isPieces ? Number(line.amount) : amountInUnit(line);
    return {
        code: line.item.code,
        place: line.place,
        amount: Math.round(amount * 1000) / 1000,
        measure: isPieces ? ("pieces" as const) : ("unit" as const),
        expiresOn: line.expiresOn,
    };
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
