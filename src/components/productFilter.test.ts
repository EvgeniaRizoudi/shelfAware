import { describe, expect, it } from "vitest";
import { filterProducts } from "./productFilter";

const named = (nameEn: string, nameEl: string) => ({ nameEn, nameEl });
const flour = {
    ...named("Bread flour", "Αλεύρι"),
    category: named("Flour & starch", "Άλευρα"),
    subcategory: named("Flours", "Αλεύρια"),
};
const pasta = {
    ...named("Spaghetti", "Σπαγγέτι"),
    category: named("Pasta & noodles", "Ζυμαρικά"),
    subcategory: named("Dry pasta", "Ξηρά ζυμαρικά"),
};

describe("filterProducts", () => {
    it("shows nothing before a search or a category", () => {
        expect(filterProducts([flour, pasta], "", [])).toEqual([]);
    });

    it("finds by name or category, without accents", () => {
        expect(filterProducts([flour, pasta], "αλευρι", [])).toEqual([flour]);
        expect(filterProducts([flour, pasta], "ζυμαρ", [])).toEqual([pasta]);
    });

    it("lists a chosen category and narrows it by search", () => {
        expect(filterProducts([flour, pasta], "", ["Pasta & noodles"])).toEqual([pasta]);
        expect(filterProducts([flour, pasta], "bread", ["Pasta & noodles"])).toEqual([]);
    });
});
