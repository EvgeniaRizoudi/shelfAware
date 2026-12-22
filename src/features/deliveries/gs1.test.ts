import { describe, expect, it } from "vitest";
import { parseScan } from "./gs1";

describe("parseScan", () => {
    it("leaves a normal barcode as it is", () => {
        expect(parseScan("5201234567890")).toEqual({ barcode: "5201234567890" });
    });

    it("reads the product and expiry date of a GS1 code", () => {
        expect(parseScan("]C1010520123456789017261220" + "10LOT7")).toEqual({
            barcode: "5201234567890",
            expiresOn: "2026-12-20",
        });
    });

    it("reads a date that follows a batch number", () => {
        expect(parseScan("\u001d010520123456789010AB\u001d15270200")).toEqual({
            barcode: "5201234567890",
            expiresOn: "2027-02-28",
        });
    });
});
