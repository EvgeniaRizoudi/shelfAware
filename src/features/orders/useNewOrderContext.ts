import { useOutletContext } from "react-router";
import type { CartLine } from "./cart";
import type { OrderArea, OrderItem } from "./ordersApi";

export type NewOrderContext = {
    lines: CartLine[];
    places: Record<string, string>;
    choosePlace: (areaCode: string, place: string) => void;
    add: (items: OrderItem[], area: OrderArea, place: string) => void;
    pick: (item: OrderItem, area: OrderArea, place: string) => void;
    change: (key: string, changes: Partial<CartLine>) => void;
};

export function useNewOrderContext() {
    return useOutletContext<NewOrderContext>();
}
