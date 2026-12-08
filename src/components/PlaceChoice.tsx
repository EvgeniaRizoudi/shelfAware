import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { localizedName } from "@/features/storage-areas/localizedName";

type Place = { code: string; nameEn: string; nameEl: string };

type PlaceChoiceProps = {
    label: string;
    places: Place[];
    value: string | undefined;
    onChange: (code: string) => void;
};

export function PlaceChoice({ label, places, value, onChange }: PlaceChoiceProps) {
    const { i18n } = useTranslation();

    return (
        <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-2 text-sm font-medium">{label}</legend>
            {places.map((place) => (
                <Button
                    key={place.code}
                    type="button"
                    variant={value === place.code ? "default" : "outline"}
                    aria-pressed={value === place.code}
                    onClick={() => onChange(place.code)}
                >
                    {localizedName(place, i18n.language)}
                </Button>
            ))}
        </fieldset>
    );
}
