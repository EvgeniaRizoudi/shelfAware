import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";
import { useTranslation } from "react-i18next";

const HINTS = new Map<DecodeHintType, unknown>([
    [DecodeHintType.ASSUME_GS1, true],
    [
        DecodeHintType.POSSIBLE_FORMATS,
        [
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.UPC_A,
            BarcodeFormat.UPC_E,
            BarcodeFormat.CODE_128,
            BarcodeFormat.CODE_39,
            BarcodeFormat.ITF,
            BarcodeFormat.CODABAR,
            BarcodeFormat.DATA_MATRIX,
        ],
    ],
]);

export function BarcodeScanner({ onScan }: { onScan: (barcode: string) => void }) {
    const { t } = useTranslation();
    const videoRef = useRef<HTMLVideoElement>(null);
    const onScanRef = useRef(onScan);
    const [hasFailed, setHasFailed] = useState(false);

    useEffect(() => {
        onScanRef.current = onScan;
    });

    useEffect(() => {
        let isDone = false;
        const started = new BrowserMultiFormatReader(HINTS).decodeFromConstraints(
            { video: { facingMode: "environment" } },
            videoRef.current!,
            (result) => {
                if (!result || isDone) return;
                isDone = true;
                onScanRef.current(result.getText());
            },
        );
        started.catch(() => setHasFailed(true));
        return () => {
            isDone = true;
            started.then((controls) => controls.stop()).catch(() => {});
        };
    }, []);

    if (hasFailed) {
        return <p className="text-sm text-destructive">{t("deliveries.noCamera")}</p>;
    }

    return (
        <div className="flex flex-col gap-2">
            <video
                ref={videoRef}
                muted
                playsInline
                className="aspect-4/3 w-full rounded-lg border bg-muted object-cover"
            />
            <p className="text-sm text-muted-foreground">{t("deliveries.aim")}</p>
        </div>
    );
}
