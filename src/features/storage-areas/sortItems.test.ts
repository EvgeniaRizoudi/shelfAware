import { describe, expect, it } from "vitest";
import { nextSort, sortItems } from "./sortItems";
import type { StorageAreaItem } from "./storageAreasApi";

const item = (nameEn: string, available: number, isLow = false, expiresOn: string | null = null) =>
    ({
        nameEn,
        nameEl: nameEn,
        category: { nameEn: "Cat", nameEl: "Cat" },
        purchaseUnit: { nameEn: "Box", nameEl: "Box" },
        packageQuantity: 1,
        unit: "kg",
        available,
        isLow,
        batches: expiresOn ? [{ expiresOn, quantity: available, isExpired: false }] : [],
    }) as StorageAreaItem;

const names = (items: StorageAreaItem[]) => items.map((i) => i.nameEn);

describe("sortItems", () => {
    const items = [item("Rice", 5), item("Basil", 2, true), item("Okra", 9, false, "2027-01-01")];

    it("puts the closest expiry first, expired included, by default", () => {
        const expired = item("Milk", 1, false, "2020-01-01");
        expect(names(sortItems([...items, expired], null, "en"))).toEqual([
            "Milk",
            "Okra",
            "Basil",
            "Rice",
        ]);
    });

    it("sorts numbers by value in both directions", () => {
        const asc = sortItems(items, { key: "available", direction: "asc" }, "en");
        const desc = sortItems(items, { key: "available", direction: "desc" }, "en");
        expect(names(asc)).toEqual(["Basil", "Rice", "Okra"]);
        expect(names(desc)).toEqual(["Okra", "Rice", "Basil"]);
    });

    it("keeps items without an expiry date last in both directions", () => {
        const asc = sortItems(items, { key: "expiry", direction: "asc" }, "en");
        const desc = sortItems(items, { key: "expiry", direction: "desc" }, "en");
        expect(names(asc)[0]).toBe("Okra");
        expect(names(desc)[0]).toBe("Okra");
    });
});

describe("nextSort", () => {
    it("cycles ascending, descending, default", () => {
        const first = nextSort(null, "product");
        const second = nextSort(first, "product");
        expect(first).toEqual({ key: "product", direction: "asc" });
        expect(second).toEqual({ key: "product", direction: "desc" });
        expect(nextSort(second, "product")).toBeNull();
        expect(nextSort(second, "package")).toEqual({ key: "package", direction: "asc" });
    });

    it("treats the default as expiry ascending", () => {
        expect(nextSort(null, "expiry")).toEqual({ key: "expiry", direction: "desc" });
        expect(nextSort(null, "product")).toEqual({ key: "product", direction: "asc" });
    });
});
