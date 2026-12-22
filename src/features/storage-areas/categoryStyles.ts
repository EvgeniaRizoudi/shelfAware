import {
    Apple,
    Beef,
    Beer,
    Carrot,
    Coffee,
    CupSoda,
    Croissant,
    Drumstick,
    Egg,
    Fish,
    GlassWater,
    IceCreamCone,
    Martini,
    Milk,
    Nut,
    Package,
    Snowflake,
    SprayCan,
    Utensils,
    Wheat,
    Wine,
    Droplet,
    type LucideIcon,
} from "lucide-react";

type CategoryStyle = { icon: LucideIcon; color: string };

const cold = "var(--area-cold)";
const freeze = "var(--area-freeze)";
const veg = "var(--area-veg)";
const pastry = "var(--area-pastry)";
const dry = "var(--area-dry)";
const cellar = "var(--area-cellar)";
const chem = "var(--area-chem)";

const rules: [RegExp, CategoryStyle][] = [
    [/ice cream|sorbet/, { icon: IceCreamCone, color: freeze }],
    [/^frozen/, { icon: Snowflake, color: freeze }],
    [/fish|seafood/, { icon: Fish, color: cold }],
    [/poultry/, { icon: Drumstick, color: cellar }],
    [/beef|lamb|pork|charcuterie|meat/, { icon: Beef, color: cellar }],
    [/egg/, { icon: Egg, color: dry }],
    [/dairy|cheese|dips/, { icon: Milk, color: cold }],
    [/fruit/, { icon: Apple, color: veg }],
    [/vegetable|herbs|mushroom|legumes|olives|plant-based/, { icon: Carrot, color: veg }],
    [
        /bakery|pastry|biscuits|dough|chocolate|cereals|desserts|portions/,
        { icon: Croissant, color: pastry },
    ],
    [/flour|rice|pasta|grains|sugar/, { icon: Wheat, color: dry }],
    [/nuts/, { icon: Nut, color: dry }],
    [/beer/, { icon: Beer, color: cellar }],
    [/cocktail|spirits|liqueur|aperitif|vermouth|alcohol|gin/, { icon: Martini, color: cellar }],
    [/wine/, { icon: Wine, color: cellar }],
    [/coffee|tea /, { icon: Coffee, color: dry }],
    [/water/, { icon: GlassWater, color: cold }],
    [/juice|soft drinks|syrups|pur[ée]es|concentrates/, { icon: CupSoda, color: cold }],
    [/cleaning|dishwashing|chemicals|hygiene|waste|gloves/, { icon: SprayCan, color: chem }],
    [/equipment|tools|glassware|tableware/, { icon: Utensils, color: chem }],
    [
        /packaging|disposables|consumables|accessories|decorations|gases/,
        { icon: Package, color: chem },
    ],
    [
        /salt|spices|oils|vinegar|sauces|condiments|stocks|jams|dressings/,
        { icon: Droplet, color: dry },
    ],
    [/canned/, { icon: Package, color: dry }],
];

export function getCategoryStyle(nameEn: string): CategoryStyle {
    const name = nameEn.toLowerCase();
    return rules.find(([pattern]) => pattern.test(name))?.[1] ?? { icon: Package, color: chem };
}
