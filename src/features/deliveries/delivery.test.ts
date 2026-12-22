import { describe, expect, it } from "vitest";
import { addLine, type ScannedLine } from "./delivery";

const line = { barcode: "1", code: "V1", amount: 10, count: 2 } as ScannedLine;

describe("addLine", () => {
    it("adds to the count of a barcode already scanned", () => {
        expect(addLine([line], { ...line, count: 3 })).toEqual([{ ...line, count: 5 }]);
    });

    it("keeps different expiry dates apart", () => {
        expect(addLine([line], { ...line, expiresOn: "2026-12-20" })).toHaveLength(2);
    });

    it("keeps different barcodes apart", () => {
        expect(addLine([line], { ...line, barcode: "2" })).toHaveLength(2);
    });
});
