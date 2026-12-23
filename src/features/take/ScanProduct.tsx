import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScanBarcode } from "lucide-react";
import { BarcodeScanner } from "@/components/BarcodeScanner";
import { InputField } from "@/components/InputField";
import { ItemsLoader } from "@/components/ItemsLoader";
import { Button } from "@/components/ui/button";

export function ScanProduct({ onScan }: { onScan: (text: string) => Promise<void> }) {
    const { t } = useTranslation();
    const [isScanning, setIsScanning] = useState(false);
    const [typedCode, setTypedCode] = useState("");
    const [isSearching, setIsSearching] = useState(false);

    async function scan(text: string) {
        setIsScanning(false);
        setIsSearching(true);
        try {
            await onScan(text);
        } finally {
            setIsSearching(false);
        }
    }

    function handleTyped(event: React.FormEvent) {
        event.preventDefault();
        const text = typedCode.trim();
        if (!text || isSearching) return;
        setTypedCode("");
        scan(text);
    }

    return (
        <div className="relative flex flex-col gap-4">
            <Button
                type="button"
                variant={isScanning ? "outline" : "default"}
                className="h-11 w-fit"
                onClick={() => setIsScanning(!isScanning)}
            >
                <ScanBarcode />
                {isScanning ? t("take.scan.close") : t("take.scan.button")}
            </Button>
            {isScanning && <BarcodeScanner onScan={scan} />}
            <form onSubmit={handleTyped} className="flex max-w-sm items-end gap-2">
                <div className="flex-1">
                    <InputField
                        id="typed-barcode"
                        label={t("take.scan.typeLabel")}
                        inputMode="numeric"
                        value={typedCode}
                        onChange={(event) => setTypedCode(event.target.value)}
                    />
                </div>
                <Button type="submit" variant="outline" className="mb-6 h-11">
                    {t("take.scan.typeButton")}
                </Button>
            </form>
            {isSearching && (
                <div className="absolute inset-y-0 left-0 flex w-full max-w-sm items-center justify-center bg-background/90">
                    <ItemsLoader />
                </div>
            )}
        </div>
    );
}
