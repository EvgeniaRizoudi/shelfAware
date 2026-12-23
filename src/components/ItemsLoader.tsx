import { useTranslation } from "react-i18next";

// Small loader: a jar, an apple and a box showing one after the other
export function ItemsLoader() {
    const { t } = useTranslation();

    return (
        <div role="status">
            <style>{`
                @media (prefers-reduced-motion: no-preference) {
                    .il-item { animation: il-item 1.2s ease-in-out infinite both; }
                }
                @keyframes il-item {
                    0% { opacity: 0; transform: translateY(-6px); }
                    25%, 60% { opacity: 1; transform: translateY(0); }
                    85%, 100% { opacity: 0; transform: translateY(0); }
                }
            `}</style>
            <svg aria-hidden="true" viewBox="0 0 72 40" className="h-10 w-auto">
                <g className="il-item">
                    <rect x="3" y="14" width="18" height="18" rx="5" fill="#E4C59E" />
                    <rect x="5" y="9" width="14" height="5" rx="2" className="fill-primary" />
                </g>
                <g className="il-item" style={{ animationDelay: "0.2s" }}>
                    <circle cx="36" cy="23" r="9" fill="#E08F86" />
                    <path d="M36 14 q4 -7 9 -4 q-3 6 -9 4z" fill="#9DBF9E" />
                </g>
                <g className="il-item" style={{ animationDelay: "0.4s" }}>
                    <rect x="51" y="15" width="18" height="17" rx="2" fill="#C98B86" />
                    <rect x="57" y="15" width="6" height="7" fill="#AF8260" />
                </g>
            </svg>
            <span className="sr-only">{t("general.loading")}</span>
        </div>
    );
}
