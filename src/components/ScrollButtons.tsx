import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

// shorter pages than this are quicker to scroll by hand
const MIN_SCROLL = 300;

export function ScrollButtons() {
    const { t } = useTranslation();
    const [position, setPosition] = useState({ top: 0, max: 0 });

    useEffect(() => {
        const update = () =>
            setPosition({
                top: window.scrollY,
                max: document.documentElement.scrollHeight - window.innerHeight,
            });
        // also fires once on start, and when a page's content grows
        const observer = new ResizeObserver(update);
        observer.observe(document.body);
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", update);
            window.removeEventListener("resize", update);
        };
    }, []);

    if (position.max < MIN_SCROLL) return null;

    const buttons = [
        { label: t("scroll.top"), Icon: ArrowUp, to: 0, isShown: position.top > 8 },
        {
            label: t("scroll.bottom"),
            Icon: ArrowDown,
            to: position.max,
            isShown: position.top < position.max - 8,
        },
    ];

    return (
        <div className="fixed right-4 bottom-4 z-40 flex flex-col gap-2">
            {buttons.map(({ label, Icon, to, isShown }) => (
                <Button
                    key={label}
                    type="button"
                    variant="outline"
                    size="icon"
                    className={`size-11 rounded-full bg-card shadow-md ${isShown ? "" : "invisible"}`}
                    aria-label={label}
                    title={label}
                    onClick={() => window.scrollTo({ top: to, behavior: "smooth" })}
                >
                    <Icon className="size-5" />
                </Button>
            ))}
        </div>
    );
}
