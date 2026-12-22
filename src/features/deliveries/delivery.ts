import type { DeliveryLine, Product } from "./deliveriesApi";

export type ScannedLine = DeliveryLine & { product: Product };

// the same barcode and expiry date again adds to its count, with the newest product and amount
export const lineKey = (line: ScannedLine) => `${line.barcode} ${line.expiresOn ?? ""}`;

export function addLine(lines: ScannedLine[], line: ScannedLine) {
    const same = lines.find((other) => lineKey(other) === lineKey(line));
    if (!same) return [...lines, line];
    return lines.map((other) =>
        other === same ? { ...line, count: same.count + line.count } : other,
    );
}
