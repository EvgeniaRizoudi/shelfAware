import { api } from "@/lib/api";
import type { components } from "@/lib/api-types";

export type OrderArea = components["schemas"]["PlaceAreaDto"];
export type OrderItem = components["schemas"]["OrderItemDto"];
export type OrderSummary = components["schemas"]["OrderSummaryDto"];
export type OrderDetail = components["schemas"]["OrderDetailDto"];
export type OrderLine = components["schemas"]["OrderLineDto"];

// moving an order to one of these changes the stock
export const STOCK_STATUSES = ["stored", "delivered"];

export async function fetchOrderAreas() {
    const { data } = await api.get<OrderArea[]>("/api/orders/areas");
    return data;
}

export async function fetchSuggestions(code: string, place: string) {
    const { data } = await api.get<OrderItem[]>(`/api/orders/areas/${code}/suggestions`, {
        params: { place },
    });
    return data;
}

export async function searchOrderItems(code: string, search: string, place: string) {
    const { data } = await api.get<OrderItem[]>(`/api/orders/areas/${code}/items`, {
        params: { search, place },
    });
    return data;
}

export async function fetchOrders() {
    const { data } = await api.get<OrderSummary[]>("/api/orders");
    return data;
}

export async function fetchOrder(id: string) {
    const { data } = await api.get<OrderDetail>(`/api/orders/${id}`);
    return data;
}

export async function createOrder(lines: OrderLine[]) {
    await api.post("/api/orders", { lines });
}

export async function updateOrder(id: number, lines: OrderLine[]) {
    await api.put(`/api/orders/${id}`, { lines });
}

export async function cancelOrder(id: number) {
    await api.patch(`/api/orders/${id}/cancel`);
}

export async function setBoughtElsewhere(id: number, code: string, boughtElsewhere: boolean) {
    await api.patch(`/api/orders/${id}/lines/${code}`, { boughtElsewhere });
}

export async function setOrderStatus(id: number, status: string, received?: OrderLine[]) {
    await api.patch(`/api/orders/${id}/status`, { status, received });
}
