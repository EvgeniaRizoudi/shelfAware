import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NavLink, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { BarcodeScanner } from "@/components/BarcodeScanner";
import { ProductSearch } from "@/components/ProductSearch";
import { SummaryDialog } from "@/components/SummaryDialog";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { parseScan } from "@/lib/gs1";
import { localizedName } from "@/features/storage-areas/localizedName";
import { fetchBarcode, fetchProducts, saveDelivery, type Product } from "./deliveriesApi";
import { addLine, lineKey, type ScannedLine } from "./delivery";
import { NewProductForm } from "./NewProductForm";
import { OrderChecklist } from "./OrderChecklist";
import { ScannedProductCard } from "./ScannedProductCard";

type Step =
    | { name: "scan" }
    | {
          name: "confirm";
          barcode: string;
          product: Product;
          amount: number;
          expiresOn?: string;
      }
    | { name: "pick"; barcode: string; expiresOn?: string }
    | { name: "create"; barcode: string; expiresOn?: string }
    | { name: "list" };

export function DeliveryPage() {
    const { t, i18n } = useTranslation();
    const { id = "" } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [step, setStep] = useState<Step>({ name: "scan" });
    const [lines, setLines] = useState<ScannedLine[]>([]);
    const [isReviewing, setIsReviewing] = useState(false);
    const { data: products = [] } = useQuery({
        queryKey: ["delivery-products"],
        queryFn: fetchProducts,
        enabled: step.name === "pick",
    });

    const back = `/orders/${id}`;

    async function handleScan(text: string) {
        const { barcode, expiresOn } = parseScan(text);
        const scanned = lines.find((line) => line.barcode === barcode);
        try {
            const known = scanned ?? (await fetchBarcode(barcode));
            setStep(
                known
                    ? {
                          name: "confirm",
                          barcode,
                          expiresOn,
                          product: known.product,
                          amount: known.amount,
                      }
                    : { name: "pick", barcode, expiresOn },
            );
        } catch {
            setStep({ name: "list" });
        }
    }

    function choose(
        { barcode, expiresOn }: { barcode: string; expiresOn?: string },
        product: Product,
    ) {
        const amount = product.packageQuantity;
        setStep({ name: "confirm", barcode, expiresOn, product, amount });
    }

    function add(
        { barcode, product }: { barcode: string; product: Product },
        amount: number,
        count: number,
        expiresOn?: string,
    ) {
        const line = { barcode, product, code: product.code, amount, count, expiresOn };
        setLines((lines) => addLine(lines, line));
    }

    const mutation = useMutation({
        mutationFn: () =>
            saveDelivery(
                Number(id),
                lines.map(({ barcode, code, amount, count, expiresOn }) => ({
                    barcode,
                    expiresOn,
                    code,
                    amount,
                    count,
                })),
            ),
        onSuccess: () => {
            toast.success(t("deliveries.saved"));
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            queryClient.invalidateQueries({ queryKey: ["storage-areas"] });
            queryClient.invalidateQueries({ queryKey: ["running-low"] });
            navigate(back);
        },
        onError: () => toast.error(t("deliveries.notSaved")),
    });

    const totalOf = (line: ScannedLine) =>
        `${line.count} × ${line.amount.toLocaleString(i18n.language)} ${line.product.unit}`;

    const nameOf = (line: ScannedLine) => localizedName(line.product, i18n.language);
    const expiryOf = (line: ScannedLine) =>
        line.expiresOn &&
        t("deliveries.expiresOn", { date: formatDate(line.expiresOn, i18n.language) });

    return (
        <div className="flex max-w-xl flex-col gap-4">
            <NavLink
                to={back}
                end
                className="flex w-fit items-center gap-1 text-sm font-medium text-primary"
            >
                <ArrowLeft className="size-4" />
                {`${t("orders.order")} #${id}`}
            </NavLink>
            <h1>
                {t("deliveries.title")}
                {` · ${t("orders.order")} #${id}`}
            </h1>

            {step.name === "scan" && (
                <>
                    <BarcodeScanner onScan={handleScan} />
                    <Button
                        type="button"
                        variant="outline"
                        className="h-11"
                        onClick={() => setStep({ name: "list" })}
                    >
                        {t("deliveries.stop")}
                    </Button>
                </>
            )}

            {step.name === "confirm" && (
                <ScannedProductCard
                    key={`${step.barcode}-${step.product.code}`}
                    barcode={step.barcode}
                    product={step.product}
                    defaultAmount={step.amount}
                    scannedExpiry={step.expiresOn}
                    onNext={(amount, count, expiresOn) => {
                        add(step, amount, count, expiresOn);
                        setStep({ name: "scan" });
                    }}
                    onDone={(amount, count, expiresOn) => {
                        add(step, amount, count, expiresOn);
                        setStep({ name: "list" });
                        setIsReviewing(true);
                    }}
                    onDifferent={() => setStep({ ...step, name: "pick" })}
                />
            )}

            {step.name === "pick" && (
                <>
                    <p className="font-medium">{t("deliveries.pick", { barcode: step.barcode })}</p>
                    <ProductSearch
                        items={products}
                        addedCodes={[]}
                        onPick={(product) => choose(step, product)}
                    />
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            className="h-11"
                            onClick={() => setStep({ ...step, name: "create" })}
                        >
                            {t("deliveries.newProduct")}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="h-11"
                            onClick={() => setStep({ name: "scan" })}
                        >
                            {t("deliveries.skip")}
                        </Button>
                    </div>
                </>
            )}

            {step.name === "create" && (
                <NewProductForm
                    onCreated={(product) => choose(step, product)}
                    onBack={() => setStep({ ...step, name: "pick" })}
                />
            )}

            {step.name === "list" && (
                <>
                    {lines.length === 0 && (
                        <p className="text-sm text-muted-foreground">{t("deliveries.empty")}</p>
                    )}
                    {lines.length > 0 && (
                        <ul className="rounded-lg border bg-card px-4 shadow-sm">
                            {lines.map((line) => {
                                const name = nameOf(line);
                                return (
                                    <li
                                        key={lineKey(line)}
                                        className="flex items-center justify-between gap-3 border-b border-dashed py-2 last:border-b-0"
                                    >
                                        <span className="font-medium">
                                            {name}
                                            <span className="block text-sm font-normal text-muted-foreground">
                                                {expiryOf(line)}
                                            </span>
                                        </span>
                                        <span className="flex items-center gap-2 whitespace-nowrap tabular-nums">
                                            {totalOf(line)}
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="size-11"
                                                aria-label={t("quantity.remove", { name })}
                                                onClick={() =>
                                                    setLines(
                                                        lines.filter((other) => other !== line),
                                                    )
                                                }
                                            >
                                                <X />
                                            </Button>
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            className="h-11"
                            onClick={() => setStep({ name: "scan" })}
                        >
                            {t("deliveries.scanMore")}
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            className="h-11"
                            disabled={lines.length === 0}
                            onClick={() => setIsReviewing(true)}
                        >
                            {t("deliveries.review")}
                        </Button>
                    </div>
                </>
            )}

            <OrderChecklist id={id} scannedCodes={lines.map((line) => line.code)} />

            <SummaryDialog
                open={isReviewing}
                title={t("deliveries.summary.title")}
                description={t("deliveries.summary.order")}
                confirmLabel={t("deliveries.summary.confirm")}
                backLabel={t("deliveries.back")}
                groups={[
                    {
                        key: "scanned",
                        title: t("deliveries.summary.scanned"),
                        rows: lines.map((line) => ({
                            key: lineKey(line),
                            name: [nameOf(line), expiryOf(line)].filter(Boolean).join(" · "),
                            amount: totalOf(line),
                        })),
                    },
                ]}
                isSaving={mutation.isPending}
                onConfirm={() => mutation.mutate()}
                onClose={() => setIsReviewing(false)}
            />
        </div>
    );
}
