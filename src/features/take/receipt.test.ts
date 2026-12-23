import { describe, expect, it } from "vitest";
import {
    addToLine,
    lineError,
    newLine,
    packsInLine,
    toTakeLine,
    type ReceiptLine,
} from "./receipt";
import type { StorageAreaItem } from "@/features/storage-areas/storageAreasApi";
import type { TakeArea } from "./takeApi";

const item = {
    code: "LEM1",
    available: 2,
    packageQuantity: 5,
    pieceWeight: 0.1,
} as StorageAreaItem;
const area = {} as TakeArea;

const line = (measure: ReceiptLine["measure"], amount: string) =>
    ({ measure, amount, place: "MAIN", item }) as ReceiptLine;

describe("lineError", () => {
    it("accepts an amount within the stock", () => {
        expect(lineError(line("unit", "10"))).toBeNull();
        expect(lineError(line("pieces", "100"))).toBeNull();
        expect(lineError(line("packs", "2"))).toBeNull();
    });

    it("rejects empty, half pieces, half packs and more than the stock", () => {
        expect(lineError(line("unit", ""))).toBe("take.errors.amount");
        expect(lineError(line("pieces", "1.5"))).toBe("take.errors.wholePieces");
        expect(lineError(line("packs", "1.5"))).toBe("take.errors.wholePacks");
        expect(lineError(line("unit", "10.5"))).toBe("take.errors.notEnough");
        expect(lineError(line("pieces", "101"))).toBe("take.errors.notEnough");
        expect(lineError(line("packs", "3"))).toBe("take.errors.notEnough");
    });
});

describe("newLine", () => {
    it("starts with one pack", () => {
        expect(newLine(item, area, "MAIN")).toMatchObject({ measure: "packs", amount: "1" });
    });

    it("turns a scanned amount into packs and keeps the scanned expiry", () => {
        expect(newLine(item, area, "MAIN", { amount: 10, expiresOn: "2027-01-01" })).toMatchObject({
            measure: "packs",
            amount: "2",
            expiresOn: "2027-01-01",
        });
    });

    it("keeps a scanned amount that is not whole packs in the item unit", () => {
        expect(newLine(item, area, "MAIN", { amount: 2 })).toMatchObject({
            measure: "unit",
            amount: "2",
        });
    });
});

describe("addToLine", () => {
    it("adds to the amount when both use the same measure", () => {
        expect(addToLine(line("unit", "1"), line("unit", "1"))).toMatchObject({
            measure: "unit",
            amount: "2",
        });
        expect(addToLine(line("packs", "1"), line("packs", "2")).amount).toBe("3");
    });

    it("counts in the item unit when the measures differ", () => {
        expect(addToLine(line("packs", "1"), line("unit", "1"))).toMatchObject({
            measure: "unit",
            amount: "6",
        });
    });
});

describe("packsInLine", () => {
    const packed = (measure: ReceiptLine["measure"], amount: string) => ({
        ...line(measure, amount),
        item: { ...item, packBarcode: "520" },
    });

    it("counts the whole packs that single ones add up to", () => {
        expect(packsInLine(packed("unit", "5"))).toBe(1);
        expect(packsInLine(packed("unit", "10"))).toBe(2);
    });

    it("is zero for less, for packs and for items without a pack barcode", () => {
        expect(packsInLine(packed("unit", "4"))).toBe(0);
        expect(packsInLine(packed("packs", "5"))).toBe(0);
        expect(packsInLine(line("unit", "5"))).toBe(0);
    });
});

describe("toTakeLine", () => {
    it("sends packs as an amount in the item unit", () => {
        expect(toTakeLine(line("packs", "2"))).toMatchObject({ amount: 10, measure: "unit" });
    });

    it("sends pieces as a piece count", () => {
        expect(toTakeLine(line("pieces", "5"))).toMatchObject({ amount: 5, measure: "pieces" });
    });
});
