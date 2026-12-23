const SEPARATOR = "\u001d";
const PREFIXES = ["]C1", "]d2", SEPARATOR];

const FIXED: Record<string, number> = { "01": 14, "02": 14, "11": 6, "13": 6, "15": 6, "17": 6 };
const VARIABLE = ["10", "21", "37"];

function toDate(value: string) {
    const [year, month, day] = [0, 2, 4].map((start) => Number(value.slice(start, start + 2)));
    // day 00 means the last day of the month
    const date = new Date(Date.UTC(2000 + year, day ? month - 1 : month, day));
    return date.toISOString().slice(0, 10);
}

// GS1 codes carry the product number and often the expiry date
export function parseScan(text: string): { barcode: string; expiresOn?: string } {
    const prefix = PREFIXES.find((start) => text.startsWith(start));
    if (!prefix) return { barcode: text };

    const content = text.slice(prefix.length);
    let rest = content;
    const fields: Record<string, string> = {};
    while (rest.length > 2) {
        const id = rest.slice(0, 2);
        let length = FIXED[id];
        let start = 2;
        if (/^3[1-6]/.test(id)) {
            // weights and measures: 4 digit identifier, 6 digit value
            [start, length] = [4, 6];
        } else if (VARIABLE.includes(id)) {
            const end = rest.indexOf(SEPARATOR);
            length = (end === -1 ? rest.length : end) - start;
        }
        if (length === undefined) break;
        fields[id] = rest.slice(start, start + length);
        rest = rest.slice(start + length);
        if (rest.startsWith(SEPARATOR)) rest = rest.slice(1);
    }

    const gtin = fields["01"] ?? fields["02"];
    const expiry = fields["17"] ?? fields["15"];
    return {
        // shop barcodes are the same number without the leading zero
        barcode: gtin ? gtin.replace(/^0(?=\d{13}$)/, "") : content,
        expiresOn: expiry && /^\d{6}$/.test(expiry) ? toDate(expiry) : undefined,
    };
}
