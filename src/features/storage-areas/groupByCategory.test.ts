import { describe, expect, it } from "vitest";
import { groupByCategory } from "./groupByCategory";
import type { StorageAreaItem } from "./storageAreasApi";

const item = (nameEn: string, category: string) =>
    ({
        nameEn,
        nameEl: nameEn,
        category: { nameEn: category, nameEl: category },
    }) as StorageAreaItem;

describe("groupByCategory", () => {
    it("groups items and sorts categories and items by name", () => {
        const groups = groupByCategory(
            [item("Rocket", "Vegetables"), item("Mint", "Herbs"), item("Okra", "Vegetables")],
            "en",
        );

        expect(groups.map((group) => group.name)).toEqual(["Herbs", "Vegetables"]);
        expect(groups[1].items.map((i) => i.nameEn)).toEqual(["Okra", "Rocket"]);
    });
});
