import { describe, expect, it } from "vitest";
import { shortName } from "./shortName";

describe("shortName", () => {
    it("keeps the first name and turns the rest into initials", () => {
        expect(shortName("Evgenia Rizoudi Stasinaki Burgit")).toBe("Evgenia R.S.B.");
    });

    it("keeps a single name as it is", () => {
        expect(shortName("Evgenia")).toBe("Evgenia");
    });

    it("ignores extra spaces", () => {
        expect(shortName("  Evgenia   rizoudi ")).toBe("Evgenia R.");
    });

    it("cuts names longer than 20 characters", () => {
        expect(shortName("Konstantinoupolitissa Rizoudi")).toBe("Konstantinoupolit…");
        expect(shortName("Evgenia Rizoudi Stas")).toBe("Evgenia R.S.");
    });

    it("returns an empty string for a missing name", () => {
        expect(shortName(null)).toBe("");
    });
});
