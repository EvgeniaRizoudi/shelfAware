import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatOneDReader } from "@zxing/browser";
import { useTranslation } from "react-i18next";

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
        const started = new BrowserMultiFormatOneDReader().decodeFromConstraints(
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
