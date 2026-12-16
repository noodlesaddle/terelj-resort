"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";

// Preliminary estimate, December 2026, before contractor quotes and operator review.
// Profit split, land rent and fee percentages are deliberately not published.
const keyFigures = [
    { value: "5", labelKey: "invest.hectares" },
    { value: "87", labelKey: "invest.keys" },
    { value: "$28.7M", labelKey: "invest.budgetFigure" },
    { value: "~9–11%", labelKey: "invest.irr" },
];

// Development budget, USD millions
const budget = [
    { labelKey: "invest.budget.villas", value: 7.24 },
    { labelKey: "invest.budget.buildingA", value: 6.65 },
    { labelKey: "invest.budget.shared", value: 2.6 },
    { labelKey: "invest.budget.boh", value: 4.48 },
    { labelKey: "invest.budget.soft", value: 7.72 },
];
// Sums to 28.69, shown as $28.7M in the headline figures
const budgetTotal = budget.reduce((sum, row) => sum + row.value, 0);

// Operating projection, USD millions, years 1–5
const operating = [
    { labelKey: "invest.ops.revenue", values: [7.06, 9.43, 11.45, 11.79, 12.14] },
    { labelKey: "invest.ops.gop", values: [2.34, 3.57, 4.83, 4.98, 5.13] },
    { labelKey: "invest.ops.ebitda", values: [1.22, 2.13, 3.1, 3.2, 3.3] },
];

const scenarios = [
    { id: "a", irr: "~9%" },
    { id: "b", irr: "~11%" },
];

const partnerPoints = ["invest.partner.1", "invest.partner.2", "invest.partner.3", "invest.partner.4"];

const money = (n: number) => n.toFixed(2);

export default function Investment() {
    const [isVisible, setIsVisible] = useState(false);
    const sectionRef = useRef<HTMLElement>(null);
    const { t } = useLanguage();

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
            { threshold: 0.05 }
        );
        if (sectionRef.current) observer.observe(sectionRef.current);
        const timeout = setTimeout(() => setIsVisible(true), 300);
        return () => { observer.disconnect(); clearTimeout(timeout); };
    }, []);

    const reveal = isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8";

    const highlights = [
        { titleKey: "invest.primeLocation", descKey: "invest.primeLocation.desc" },
        { titleKey: "invest.growingTourism", descKey: "invest.growingTourism.desc" },
        { titleKey: "invest.uniqueOffering", descKey: "invest.uniqueOffering.desc" },
        { titleKey: "invest.operator", descKey: "invest.operator.desc" },
        { titleKey: "invest.packages", descKey: "invest.packages.desc" },
        { titleKey: "invest.yearRound", descKey: "invest.yearRound.desc" },
    ];

    return (
        <section ref={sectionRef} id="investment" className="py-28 md:py-40 px-8 md:px-20 bg-white">
            <div className="max-w-7xl mx-auto">
                <div className={`text-center mb-16 md:mb-20 transition-all duration-1000 ${reveal}`}>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight">{t("invest.title")}</h2>
                    <p className="text-xl md:text-2xl text-gray-600 font-light max-w-3xl mx-auto">{t("invest.subtitle")}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 mb-24 md:mb-32">
                    {highlights.map((h, index) => (
                        <div key={index} className={`transition-all duration-700 ${reveal}`} style={{ transitionDelay: `${index * 100}ms` }}>
                            <div className="h-full p-8 bg-gray-50 rounded-lg hover:shadow-lg transition-shadow duration-300">
                                <h3 className="text-2xl font-bold mb-4 tracking-tight">{t(h.titleKey)}</h3>
                                <p className="text-base font-light text-gray-600 leading-relaxed">{t(h.descKey)}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className={`grid grid-cols-2 md:grid-cols-4 gap-8 mb-8 transition-all duration-1000 ${reveal}`} style={{ transitionDelay: "600ms" }}>
                    {keyFigures.map((f) => (
                        <div key={f.labelKey} className="text-center">
                            <div className="whitespace-nowrap text-3xl md:text-4xl lg:text-5xl font-bold mb-2">{f.value}</div>
                            <div className="text-sm md:text-base text-gray-600 font-light">{t(f.labelKey)}</div>
                        </div>
                    ))}
                </div>
                <p className={`text-center text-sm text-gray-500 font-light max-w-3xl mx-auto mb-20 md:mb-28 transition-all duration-1000 ${reveal}`} style={{ transitionDelay: "650ms" }}>
                    {t("invest.disclaimer")}
                </p>

                <div className={`grid grid-cols-1 xl:grid-cols-2 gap-8 md:gap-10 mb-8 md:mb-10 transition-all duration-1000 ${reveal}`} style={{ transitionDelay: "700ms" }}>
                    {/* Development budget */}
                    <div className="p-8 bg-gray-50 rounded-lg">
                        <h3 className="text-2xl font-bold mb-2 tracking-tight">{t("invest.budget.title")}</h3>
                        <p className="text-base font-light text-gray-600 leading-relaxed mb-6">{t("invest.budget.lead")}</p>
                        <table className="w-full text-sm md:text-base">
                            <caption className="sr-only">{t("invest.budget.title")}</caption>
                            <thead>
                                <tr className="text-xs text-gray-500 uppercase tracking-wider">
                                    <th scope="col" className="text-left font-normal pb-3"><span className="sr-only">{t("invest.budget.title")}</span></th>
                                    <th scope="col" className="text-right font-normal pb-3 whitespace-nowrap">{t("invest.unit")}</th>
                                </tr>
                            </thead>
                            <tbody className="font-light text-gray-700">
                                {budget.map((row) => (
                                    <tr key={row.labelKey} className="border-t border-gray-200">
                                        <th scope="row" className="text-left font-light py-3 pr-4">{t(row.labelKey)}</th>
                                        <td className="text-right py-3 tabular-nums">{money(row.value)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr className="border-t-2 border-gray-900">
                                    <th scope="row" className="text-left font-bold py-3">{t("invest.budget.total")}</th>
                                    <td className="text-right font-bold py-3 tabular-nums">{money(budgetTotal)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    {/* Operating projection */}
                    <div className="p-8 bg-gray-50 rounded-lg">
                        <h3 className="text-2xl font-bold mb-2 tracking-tight">{t("invest.ops.title")}</h3>
                        <p className="text-base font-light text-gray-600 leading-relaxed mb-6">{t("invest.ops.rates")}</p>
                        <div className="overflow-x-auto -mx-2 px-2">
                            <table className="w-full min-w-[28rem] text-sm md:text-base">
                                <caption className="sr-only">{`${t("invest.ops.title")} (${t("invest.unit")})`}</caption>
                                <thead>
                                    <tr className="text-xs text-gray-500 uppercase tracking-wider">
                                        <th scope="col" className="text-left font-normal pb-3 whitespace-nowrap">{t("invest.unit")}</th>
                                        {[1, 2, 3, 4, 5].map((n) => (
                                            <th key={n} scope="col" className="text-right font-normal pb-3 pl-3 whitespace-nowrap">
                                                {t("invest.ops.yearN").replace("{n}", String(n))}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="font-light text-gray-700">
                                    {operating.map((row) => (
                                        <tr key={row.labelKey} className="border-t border-gray-200">
                                            <th scope="row" className="text-left font-light py-3 pr-4">{t(row.labelKey)}</th>
                                            {row.values.map((v, i) => (
                                                <td key={i} className="text-right py-3 pl-3 tabular-nums">{money(v)}</td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className={`grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10 mb-20 md:mb-28 transition-all duration-1000 ${reveal}`} style={{ transitionDelay: "800ms" }}>
                    {/* Investor returns */}
                    <div className="p-8 bg-gray-50 rounded-lg">
                        <h3 className="text-2xl font-bold mb-2 tracking-tight">{t("invest.returns.title")}</h3>
                        <p className="text-base font-light text-gray-600 leading-relaxed mb-6">{t("invest.returns.lead")}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                            {scenarios.map((s) => (
                                <div key={s.id} className="bg-white rounded-lg p-6">
                                    <div className="text-xs md:text-sm text-gray-500 tracking-wider uppercase mb-3">{t(`invest.returns.${s.id}.title`)}</div>
                                    <div className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">{s.irr}</div>
                                    <p className="text-sm font-light text-gray-600 leading-relaxed">{t(`invest.returns.${s.id}.desc`)}</p>
                                </div>
                            ))}
                        </div>
                        <p className="text-sm font-light text-gray-500 leading-relaxed">{t("invest.returns.noDebt")}</p>
                    </div>

                    {/* Partnership */}
                    <div className="p-8 bg-gray-50 rounded-lg">
                        <h3 className="text-2xl font-bold mb-6 tracking-tight">{t("invest.partner.title")}</h3>
                        <ul className="space-y-4">
                            {partnerPoints.map((key) => (
                                <li key={key} className="flex items-start text-base font-light text-gray-700 leading-relaxed">
                                    <span className="inline-block w-2 h-2 bg-gray-900 rounded-full mr-4 mt-2 flex-shrink-0"></span>
                                    <span>{t(key)}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className={`text-center max-w-2xl mx-auto transition-all duration-1000 ${reveal}`} style={{ transitionDelay: "900ms" }}>
                    <p className="text-base md:text-lg text-gray-600 font-light mb-8">{t("invest.deckNote")}</p>
                    <a href="mailto:tserenbal.g@gmail.com?subject=Terelj%20Wellness%20Resort%20%E2%80%94%20Investment%20Deck%20Request">
                        <Button size="lg" className="bg-black text-white hover:bg-gray-800 text-lg px-8 py-6 h-auto font-light">
                            {t("contact.requestDeck")}
                        </Button>
                    </a>
                </div>
            </div>
        </section>
    );
}
