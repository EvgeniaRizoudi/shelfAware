import { useEffect, useRef, useState } from "react";
import {
    BarcodeDetector as WasmBarcodeDetector,
    prepareZXingModule,
    type BarcodeFormat,
} from "barcode-detector/ponyfill";
import wasmUrl from "zxing-wasm/reader/zxing_reader.wasm?url";
import { useTranslation } from "react-i18next";

const FORMATS: BarcodeFormat[] = [
    "ean_13",
    "ean_8",
    "upc_a",
    "upc_e",
    "code_128",
    "code_39",
    "itf",
    "codabar",
    "data_matrix",
];
const SIZE = { width: { ideal: 1280 }, height: { ideal: 720 } };

prepareZXingModule({
    overrides: {
        locateFile: (path, prefix) => (path.endsWith(".wasm") ? wasmUrl : prefix + path),
    },
    fireImmediately: false,
});

// phones and Chrome on Android have a built-in scanner, other browsers use the bundled one
function createDetector() {
    const Native = (globalThis as { BarcodeDetector?: typeof WasmBarcodeDetector }).BarcodeDetector;
    return new (Native ?? WasmBarcodeDetector)({ formats: FORMATS });
}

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
        let stream: MediaStream | undefined;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const video = videoRef.current!;
        const detector = createDetector();

        async function scan() {
            if (isDone) return;
            try {
                const [found] = await detector.detect(video);
                if (found && !isDone) {
                    isDone = true;
                    onScanRef.current(found.rawValue);
                    return;
                }
            } catch {
                // a frame that cannot be read is skipped
            }
            timer = setTimeout(scan, 150);
        }

        async function open() {
            const camera = navigator.mediaDevices;
            try {
                stream = await camera.getUserMedia({
                    video: { facingMode: "environment", ...SIZE },
                });
            } catch {
                stream = await camera.getUserMedia({ video: SIZE });
            }
            if (isDone) {
                stream.getTracks().forEach((track) => track.stop());
                return;
            }
            video.srcObject = stream;
            await video.play();
            scan();
        }

        // React mounts twice in development, so the first start is cancelled before it begins
        const starter = setTimeout(() => {
            open().catch(() => {
                if (!isDone) setHasFailed(true);
            });
        }, 0);
        return () => {
            isDone = true;
            clearTimeout(starter);
            clearTimeout(timer);
            stream?.getTracks().forEach((track) => track.stop());
            video.srcObject = null;
        };
    }, []);

    if (hasFailed) {
        return <p className="text-sm text-destructive">{t("deliveries.noCamera")}</p>;
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="relative overflow-hidden rounded-lg">
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="aspect-4/3 w-full rounded-lg border bg-muted object-cover"
                />
                <div className="pointer-events-none absolute inset-x-[15%] top-[35%] bottom-[35%] rounded-lg border-2 border-white/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.25)]" />
            </div>
            <p className="text-sm text-muted-foreground">{t("deliveries.aim")}</p>
        </div>
    );
}
