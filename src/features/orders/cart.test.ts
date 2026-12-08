import { describe, expect, it } from "vitest";
import { addItems, isWholeQuantity, type CartLine } from "./cart";
import type { OrderItem } from "./ordersApi";

const item = (code: string) => ({ code, quantity: 2 }) as OrderItem;
const area = { code: "DRY" } as CartLine["area"];

describe("cart", () => {
    it("ticks new suggestions and leaves known ones as they are", () => {
        const first = addItems([], [item("a")], area, "main");
        const unticked = [{ ...first[0], checked: false }];

        const result = addItems(unticked, [item("a"), item("b")], area, "main");

        expect(result.map((line) => [line.item.code, line.checked, line.quantity])).toEqual([
            ["a", false, "2"],
            ["b", true, "2"],
        ]);
    });

    it("accepts whole packages only", () => {
        expect(isWholeQuantity("3")).toBe(true);
        expect(isWholeQuantity("1.5")).toBe(false);
        expect(isWholeQuantity("")).toBe(false);
    });
});
