import type { OrderArea, OrderItem } from "./ordersApi";

export type CartLine = {
    item: OrderItem;
    area: OrderArea;
    place: string;
    quantity: string;
    checked: boolean;
};

// the same product can be ordered for a shelf and for main storage
export function lineKey(code: string, place: string) {
    return `${code} ${place}`;
}

export function keyOf(line: CartLine) {
    return lineKey(line.item.code, line.place);
}

// adds only the products not seen yet, so an unticked one stays unticked
export function addItems(lines: CartLine[], items: OrderItem[], area: OrderArea, place: string) {
    const known = new Set(lines.map(keyOf));
    const added = items
        .filter((item) => !known.has(lineKey(item.code, place)))
        .map((item) => ({ item, area, place, quantity: String(item.quantity), checked: true }));
    return added.length ? [...lines, ...added] : lines;
}

export function isWholeQuantity(quantity: string) {
    return Number.isInteger(Number(quantity)) && Number(quantity) > 0;
}
