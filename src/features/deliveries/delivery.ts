import type { DeliveryLine, Product } from "./deliveriesApi";

export type ScannedLine = DeliveryLine & { product: Product };

// the same barcode again adds to its count, with the newest product and amount
export function addLine(lines: ScannedLine[], line: ScannedLine) {
    const same = lines.find((other) => other.barcode === line.barcode);
    if (!same) return [...lines, line];
    return lines.map((other) =>
        other === same ? { ...line, count: same.count + line.count } : other,
    );
}
