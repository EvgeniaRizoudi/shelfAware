import {
    Carrot,
    Croissant,
    Drumstick,
    IceCreamCone,
    Milk,
    Package,
    Refrigerator,
    Snowflake,
    SprayCan,
    TriangleAlert,
    Wheat,
    Wine,
    type LucideIcon,
} from "lucide-react";

const areaStyles: Record<string, { icon: LucideIcon; color: string }> = {
    DRY: { icon: Wheat, color: "var(--area-dry)" },
    VEG: { icon: Carrot, color: "var(--area-veg)" },
    THAW: { icon: Refrigerator, color: "var(--area-cold)" },
    POUL: { icon: Drumstick, color: "var(--area-cold)" },
    DELI: { icon: Milk, color: "var(--area-cold)" },
    BAKE: { icon: Croissant, color: "var(--area-pastry)" },
    FZ1: { icon: Snowflake, color: "var(--area-freeze)" },
    FZ2: { icon: Snowflake, color: "var(--area-freeze)" },
    ICE: { icon: IceCreamCone, color: "var(--area-freeze)" },
    BEV: { icon: Wine, color: "var(--area-cellar)" },
    CLEAN: { icon: SprayCan, color: "var(--area-chem)" },
    SAFE: { icon: TriangleAlert, color: "var(--area-chem)" },
};

export function getAreaStyle(code: string) {
    return areaStyles[code] ?? { icon: Package, color: "var(--area-chem)" };
}
