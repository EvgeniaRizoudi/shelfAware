import { describe, expect, it } from "vitest";
import { lineError, type ReceiptLine } from "./receipt";

const line = (measure: ReceiptLine["measure"], amount: string) =>
    ({
        measure,
        amount,
        item: { available: 2, packageQuantity: 5, pieceWeight: 0.1 },
    }) as ReceiptLine;

describe("lineError", () => {
    it("accepts an amount within the stock", () => {
        expect(lineError(line("unit", "10"))).toBeNull();
        expect(lineError(line("pieces", "100"))).toBeNull();
    });

    it("rejects empty, half pieces and more than the stock", () => {
        expect(lineError(line("unit", ""))).toBe("take.errors.amount");
        expect(lineError(line("pieces", "1.5"))).toBe("take.errors.wholePieces");
        expect(lineError(line("unit", "10.5"))).toBe("take.errors.notEnough");
        expect(lineError(line("pieces", "101"))).toBe("take.errors.notEnough");
    });
});
