import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";
import { InputField } from "@/components/InputField";
import { SelectField, type SelectOption } from "@/components/SelectField";
import { Button } from "@/components/ui/button";
import { localizedName } from "@/features/storage-areas/localizedName";
import { requiredField } from "@/lib/validation";
import {
    createProduct,
    fetchProductOptions,
    type Product,
    type ProductOptions,
} from "./deliveriesApi";

const isPositive = (value: string) => Number(value) > 0;

const schema = z
    .object({
        nameEl: requiredField,
        nameEn: z.string(),
        category: requiredField,
        subcategory: requiredField,
        area: requiredField,
        brand: z.string(),
        newBrand: z.string(),
        purchaseUnit: requiredField,
        packageQuantity: requiredField.refine(isPositive, "validation.positive_number"),
        unit: requiredField,
        lowStockLimit: z
            .string()
            .refine((value) => value === "" || Number(value) >= 0, "validation.positive_number"),
    })
    .refine((values) => values.brand || values.newBrand.trim(), {
        path: ["brand"],
        message: "validation.required",
    });

type FormValues = z.infer<typeof schema>;

type NewProductFormProps = {
    onCreated: (product: Product) => void;
    onBack: () => void;
};

export function NewProductForm({ onCreated, onBack }: NewProductFormProps) {
    const { data: options } = useQuery({
        queryKey: ["product-options"],
        queryFn: fetchProductOptions,
    });
    return options ? <Fields options={options} onCreated={onCreated} onBack={onBack} /> : null;
}

function Fields({ options, onCreated, onBack }: NewProductFormProps & { options: ProductOptions }) {
    const { t, i18n } = useTranslation();
    const queryClient = useQueryClient();
    const {
        register,
        control,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            nameEl: "",
            nameEn: "",
            category: "",
            subcategory: "",
            area: "",
            brand: "",
            newBrand: "",
            purchaseUnit: "",
            packageQuantity: "",
            unit: "",
            lowStockLimit: "",
        },
    });
    const category = useWatch({ control, name: "category" });

    const mutation = useMutation({
        mutationFn: (values: FormValues) =>
            createProduct({
                nameEl: values.nameEl,
                nameEn: values.nameEn,
                subcategory: values.subcategory,
                area: values.area,
                brand: values.brand,
                newBrand: values.newBrand,
                purchaseUnit: values.purchaseUnit,
                packageQuantity: Number(values.packageQuantity),
                unit: values.unit,
                lowStockLimit:
                    values.lowStockLimit === "" ? undefined : Number(values.lowStockLimit),
            }),
        onSuccess: (product) => {
            queryClient.invalidateQueries({ queryKey: ["delivery-products"] });
            queryClient.invalidateQueries({ queryKey: ["product-options"] });
            onCreated(product);
        },
        onError: () => toast.error(t("deliveries.productNotSaved")),
    });

    const toOptions = (choices: ProductOptions["areas"]): SelectOption[] =>
        choices.map((choice) => ({
            value: choice.code,
            label: localizedName(choice, i18n.language),
        }));
    const subcategories =
        options.categories.find((choice) => choice.code === category)?.subcategories ?? [];
    const errorOf = (name: keyof FormValues) => {
        const message = errors[name]?.message;
        return message ? t(message) : undefined;
    };

    const select = (
        name: "category" | "subcategory" | "area" | "brand" | "purchaseUnit" | "unit",
        choices: ProductOptions["areas"],
        onPicked?: () => void,
    ) => (
        <Controller
            name={name}
            control={control}
            render={({ field }) => (
                <SelectField
                    label={t(`deliveries.fields.${name}`)}
                    id={`product-${name}`}
                    value={field.value}
                    onValueChange={(value) => {
                        field.onChange(value);
                        onPicked?.();
                    }}
                    options={toOptions(choices)}
                    error={errorOf(name)}
                />
            )}
        />
    );
    const input = (
        name: "nameEl" | "nameEn" | "newBrand" | "packageQuantity" | "lowStockLimit",
        isNumber = false,
    ) => (
        <InputField
            label={t(`deliveries.fields.${name}`)}
            id={`product-${name}`}
            autoComplete="off"
            {...(isNumber && { type: "number", inputMode: "decimal", step: "any", min: "0" })}
            {...register(name)}
            error={errorOf(name)}
        />
    );

    return (
        <form
            noValidate
            onSubmit={handleSubmit((values) => mutation.mutate(values))}
            className="grid gap-x-4 rounded-lg border bg-card p-4 shadow-sm sm:grid-cols-2"
        >
            {input("nameEl")}
            {input("nameEn")}
            {select("category", options.categories, () => setValue("subcategory", ""))}
            {select("subcategory", subcategories)}
            {select("area", options.areas)}
            {select("brand", options.brands)}
            {input("newBrand")}
            {select("purchaseUnit", options.purchaseUnits)}
            {input("packageQuantity", true)}
            {select("unit", options.units)}
            {input("lowStockLimit", true)}
            <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" className="h-11" disabled={mutation.isPending}>
                    {t("deliveries.saveProduct")}
                </Button>
                <Button type="button" variant="outline" className="h-11" onClick={onBack}>
                    {t("deliveries.back")}
                </Button>
            </div>
        </form>
    );
}
