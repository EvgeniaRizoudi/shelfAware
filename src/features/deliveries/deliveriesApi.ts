import axios from "axios";
import { api } from "@/lib/api";
import type { components } from "@/lib/api-types";

export type Product = components["schemas"]["ProductDto"];
export type ScannedBarcode = components["schemas"]["ScannedBarcodeDto"];
export type ProductOptions = components["schemas"]["ProductOptionsDto"];
export type NewProduct = components["schemas"]["CreateProductDto"];
export type DeliveryLine = components["schemas"]["DeliveryLineDto"];

export async function fetchBarcode(barcode: string) {
    try {
        const { data } = await api.get<ScannedBarcode>(
            `/api/deliveries/barcodes/${encodeURIComponent(barcode)}`,
        );
        return data;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) return null;
        throw error;
    }
}

export async function fetchProducts() {
    const { data } = await api.get<Product[]>("/api/deliveries/products");
    return data;
}

export async function fetchProductOptions() {
    const { data } = await api.get<ProductOptions>("/api/deliveries/product-options");
    return data;
}

export async function createProduct(product: NewProduct) {
    const { data } = await api.post<Product>("/api/deliveries/products", product);
    return data;
}

export async function saveDelivery(orderId: number, lines: DeliveryLine[]) {
    await api.post("/api/deliveries", { orderId, lines });
}
