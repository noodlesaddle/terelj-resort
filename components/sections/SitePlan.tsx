"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import {
    BUILDINGS,
    BUILDING_CATS,
    BuildingCat,
    COMPOUND,
    COURT,
    DATES,
    DateKey,
    DRIVES,
    EMERGENCY_ROUTE,
    FOOTPATHS,
    LAWNS,
    PARKING,
    PLAY_AREA,
    ROADS,
    ROUNDABOUTS,
    SITE_BOUNDARY,
    TREES,
    TREE_HEIGHT_M,
    TREE_RADIUS,
    VIEWBOX,
    VIEWBOX_COMPACT,
    compassKey,
    polyPath,
    prismShadow,
    shadowVector,
    sunPosition,
} from "@/lib/sitePlan";

const START = 9;
const END = 17;
const STUDY_TIMES = [9, 12, 15, 17];
const DATE_KEYS = Object.keys(DATES) as DateKey[];

type Layer = "roads" | "paths" | "landscape" | "shadows";
const LAYERS: Layer[] = ["roads", "paths", "landscape", "shadows"];

const CAT_SWATCH: Record<BuildingCat, string> = {
    villa: "#f4ede2",
    guest: "#efe3d0",
    club: "#e6dccb",
    mainA: "#ebe7e1",
    mainB: "#e2ddd6",
    staff: "#dcdad6",
    utility: "#d4d2cf",
};

const r1 = (n: number) => Math.round(n * 10) / 10;

function formatTime(h: number) {
    const total = Math.round(h * 60);
    return `${Math.floor(total / 60)}:${(total % 60).toString().padStart(2, "0")}`;
}

export default function SitePlan() {
    const { t } = useLanguage();
    const sectionRef = useRef<HTMLElement>(null);
    const [hours, setHours] = useState(START);
    const [date, setDate] = useState<DateKey>("mar");
    const [active, setActive] = useState<BuildingCat | null>(null);
    const [layers, setLayers] = useState<Record<Layer, boolean>>({ roads: true, paths: true, landscape: true, shadows: true });
    const [compact, setCompact] = useState(false);

    // Below the lg breakpoint the plan shares the screen with the controls, so crop it tighter
    useEffect(() => {
        const mq = window.matchMedia("(max-width: 1023px)");
        const apply = () => setCompact(mq.matches);
        apply();
        mq.addEventListener("change", apply);
        return () => mq.removeEventListener("change", apply);
    }, []);

    // Scroll position inside the tall section drives the time of day
    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const el = sectionRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const travel = rect.height - window.innerHeight;
            const p = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
            setHours(START + p * (END - START));
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        onScroll();
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            if (frame) cancelAnimationFrame(frame);
        };
    }, []);

    // Moving the slider scrolls the page to the matching point, so scroll and slider stay in sync
    const scrollToHours = (h: number) => {
        const el = sectionRef.current;
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const travel = el.offsetHeight - window.innerHeight;
        window.scrollTo({ top: top + ((h - START) / (END - START)) * travel, behavior: "instant" as ScrollBehavior });
    };

    const sun = sunPosition(date, hours);
    const shadow = shadowVector(sun.alt, sun.az);

    const shadowPaths = shadow ? BUILDINGS.flatMap((b) => prismShadow(b.pts, [shadow[0] * b.h, shadow[1] * b.h])) : [];

    const treeShadow = shadow ? [shadow[0] * TREE_HEIGHT_M * 0.75, shadow[1] * TREE_HEIGHT_M * 0.75] : null;

    // Sun path across the sky for the dial
    const dial = useMemo(() => {
        const pts: string[] = [];
        for (let h = 4; h <= 21; h += 0.25) {
            const p = sunPosition(date, h);
            if (p.alt < 0) continue;
            pts.push(`${azToX(p.az).toFixed(1)},${altToY(p.alt).toFixed(1)}`);
        }
        return pts.join(" ");
    }, [date]);

    const { x: vx, y: vy, w: vw, h: vh } = compact ? VIEWBOX_COMPACT : VIEWBOX;
    const cx = vx + vw / 2;
    const cy = vy + vh / 2;
    const sunR = Math.min(vw, vh) / 2 - 36;
    const sunX = r1(cx + Math.sin((sun.az * Math.PI) / 180) * sunR);
    const sunY = r1(cy - Math.cos((sun.az * Math.PI) / 180) * sunR);
    const dusk = sun.alt < 8 ? r1(Math.min(0.28, ((8 - sun.alt) / 8) * 0.28) * 100) / 100 : 0;

    const toggle = (l: Layer) => setLayers((s) => ({ ...s, [l]: !s[l] }));

    return (
        <section ref={sectionRef} id="siteplan" className="relative bg-stone-50 h-[260vh] lg:h-[320vh]">
            {/* svh = the height the phone browser actually shows, so its toolbars never cover the plan */}
            <div className="sticky top-0 h-screen h-svh pt-[4.75rem] md:pt-24 pb-2 md:pb-8 px-3 sm:px-8 md:px-16 flex flex-col">
                <div className="max-w-7xl w-full mx-auto flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] gap-2 lg:gap-12">
                    {/* Plan */}
                    <div className="relative flex-1 min-h-0 order-2 lg:order-1 flex items-center justify-center">
                        {active && (
                            <p className="lg:hidden absolute top-1 left-1 z-10 rounded-full bg-white/90 border border-stone-200 px-3 py-1 text-xs text-stone-800 shadow-sm pointer-events-none">
                                {t(`siteplan.b.${active}`)}
                            </p>
                        )}
                        <svg
                            viewBox={`${vx} ${vy} ${vw} ${vh}`}
                            className="w-full h-full select-none"
                            role="img"
                            aria-label={t("siteplan.title")}
                            onMouseLeave={() => setActive(null)}
                        >
                            <defs>
                                <pattern id="sp-bays" width="8" height="8" patternUnits="userSpaceOnUse">
                                    <rect width="8" height="8" fill="#e7e5e4" />
                                    <path d="M 0 0 L 0 8" stroke="#a8a29e" strokeWidth="1" />
                                </pattern>
                                <clipPath id="sp-clip">
                                    <rect x={vx} y={vy} width={vw} height={vh} />
                                </clipPath>
                            </defs>

                            <g clipPath="url(#sp-clip)">
                                <rect x={vx} y={vy} width={vw} height={vh} fill="#fafaf7" onClick={() => setActive(null)} />
                                <path d={polyPath(SITE_BOUNDARY)} fill="#f3f1ea" stroke="#a8a29e" strokeWidth="1.2" strokeDasharray="6 4" />

                                {layers.landscape && (
                                    <g>
                                        <path d={polyPath(COMPOUND)} fill="#e6eedc" />
                                        {LAWNS.map((l, i) => (
                                            <path key={i} d={polyPath(l)} fill="#dbe7cf" />
                                        ))}
                                        <path d={polyPath(PLAY_AREA)} fill="#e7e5e4" />
                                        <path d={polyPath(COURT)} fill="#c9d9c0" stroke="#fff" strokeWidth="1.5" />
                                    </g>
                                )}

                                {layers.roads && (
                                    <g>
                                        {PARKING.map((p, i) => (
                                            <path key={i} d={polyPath(p)} fill="url(#sp-bays)" stroke="#a8a29e" strokeWidth="0.8" />
                                        ))}
                                        {ROADS.map((d, i) => (
                                            <path key={i} d={d} fill="none" stroke="#cbc6bf" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
                                        ))}
                                        {ROADS.map((d, i) => (
                                            <path key={`c${i}`} d={d} fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="6 6" />
                                        ))}
                                        {ROUNDABOUTS.map(({ c, r }, i) => (
                                            <g key={i}>
                                                <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke="#cbc6bf" strokeWidth="11" />
                                                <circle cx={c[0]} cy={c[1]} r={Math.max(2, r - 6)} fill="#dbe7cf" />
                                            </g>
                                        ))}
                                        <path d={EMERGENCY_ROUTE} fill="none" stroke="#dc2626" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="8 5" />
                                    </g>
                                )}

                                {layers.paths && (
                                    <g fill="none" strokeLinecap="round">
                                        {DRIVES.map((d, i) => (
                                            <path key={i} d={d} stroke="#d6d3d1" strokeWidth="7" />
                                        ))}
                                        {FOOTPATHS.map((d, i) => (
                                            <path key={i} d={d} stroke="#c08a52" strokeWidth="2.4" strokeDasharray="0.1 5" />
                                        ))}
                                    </g>
                                )}

                                {layers.shadows && shadow && (
                                    <g opacity="0.24" fill="#1c1917">
                                        {shadowPaths.map((d, i) => (
                                            <path key={i} d={d} />
                                        ))}
                                        {layers.landscape &&
                                            treeShadow &&
                                            TREES.map(([x, y], i) => (
                                                <circle key={i} cx={r1(x + treeShadow[0])} cy={r1(y + treeShadow[1])} r={TREE_RADIUS} />
                                            ))}
                                    </g>
                                )}

                                {layers.landscape && (
                                    <g>
                                        {TREES.map(([x, y], i) => (
                                            <circle key={i} cx={r1(x)} cy={r1(y)} r={TREE_RADIUS} fill="#a3bd8f" stroke="#7f9c6b" strokeWidth="1" />
                                        ))}
                                    </g>
                                )}

                                <g>
                                    {BUILDINGS.map((b, i) => {
                                        const on = active === b.cat;
                                        return (
                                            <path
                                                key={i}
                                                d={polyPath(b.pts)}
                                                fill={on ? "#c9a46c" : CAT_SWATCH[b.cat]}
                                                stroke={on ? "#7c5a2a" : "#57534e"}
                                                strokeWidth={on ? 1.8 : 1.1}
                                                strokeLinejoin="round"
                                                className="cursor-pointer transition-colors duration-200"
                                                onMouseEnter={() => setActive(b.cat)}
                                                onClick={() => setActive(b.cat)}
                                            />
                                        );
                                    })}
                                </g>

                                {dusk > 0 && <rect x={vx} y={vy} width={vw} height={vh} fill="#0f172a" opacity={dusk} pointerEvents="none" />}

                                {/* Sun direction */}
                                {sun.alt > 0 && (
                                    <g pointerEvents="none">
                                        <line x1={cx} y1={cy} x2={sunX} y2={sunY} stroke="#f59e0b" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="4 6" />
                                        <circle cx={sunX} cy={sunY} r="28" fill="#fbbf24" opacity="0.22" />
                                        <circle cx={sunX} cy={sunY} r="16" fill="#f59e0b" />
                                    </g>
                                )}

                                {/* North arrow */}
                                <g transform={`translate(${vx + vw - 34} ${vy + 38})`} pointerEvents="none">
                                    <circle r="18" fill="#fff" stroke="#a8a29e" />
                                    <path d="M 0 -13 L 6 6 L 0 2 L -6 6 Z" fill="#44403c" />
                                    <text y="-22" textAnchor="middle" fontSize="12" fontWeight="700" fill="#44403c">
                                        N
                                    </text>
                                </g>
                            </g>
                        </svg>
                    </div>

                    {/* Panel */}
                    <div className="order-1 lg:order-2 flex flex-col justify-center gap-2 lg:gap-4 xl:gap-5 min-w-0 shrink-0">
                        <div>
                            <p className="hidden md:block text-xs uppercase tracking-[0.2em] text-stone-500 mb-2">{t("siteplan.eyebrow")}</p>
                            <h2 className="text-xl md:text-4xl lg:text-5xl font-bold tracking-tight">{t("siteplan.title")}</h2>
                            <p className="hidden [@media(min-width:1024px)_and_(min-height:860px)]:block text-base text-stone-600 font-light mt-4 leading-relaxed">{t("siteplan.subtitle")}</p>
                        </div>

                        <div className="flex items-end justify-between gap-4">
                            <div>
                                <p className="text-[10px] md:text-xs uppercase tracking-wider text-stone-500">{t(`siteplan.date.${date}`)}</p>
                                <p className="text-2xl md:text-4xl xl:text-5xl font-light tabular-nums leading-tight">{formatTime(hours)}</p>
                                <p className="text-xs md:text-sm text-stone-600 mt-1">
                                    {sun.alt > 0
                                        ? `${t("siteplan.sunHeight")} ${Math.round(sun.alt)}° · ${t("siteplan.sunFrom")} ${t(`siteplan.dir.${compassKey(sun.az)}`)}`
                                        : t("siteplan.belowHorizon")}
                                </p>
                            </div>
                            <svg viewBox="0 0 240 110" className="w-28 md:w-56 shrink-0" aria-hidden="true">
                                <line x1="8" y1="96" x2="232" y2="96" stroke="#a8a29e" />
                                <polyline points={dial} fill="none" stroke="#f59e0b" strokeOpacity="0.5" strokeDasharray="3 4" strokeWidth="1.5" />
                                {sun.alt > 0 && <circle cx={r1(azToX(sun.az))} cy={r1(altToY(sun.alt))} r="10" fill="#f59e0b" />}
                                {(["E", "S", "W"] as const).map((d, i) => (
                                    <text key={d} x={r1(azToX(90 + i * 90))} y="108" fontSize="10" textAnchor="middle" fill="#78716c">
                                        {t(`siteplan.dir.${d}`)}
                                    </text>
                                ))}
                            </svg>
                        </div>

                        <div>
                            <input
                                type="range"
                                min={START}
                                max={END}
                                step={0.25}
                                value={hours}
                                onChange={(e) => scrollToHours(Number(e.target.value))}
                                aria-label={t("siteplan.time")}
                                className="w-full accent-amber-500"
                            />
                            <div className="relative h-4 text-[10px] md:text-xs text-stone-500 tabular-nums">
                                {STUDY_TIMES.map((h) => (
                                    <span key={h} className={`absolute ${h === START ? "" : h === END ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: `${((h - START) / (END - START)) * 100}%` }}>
                                        {h}:00
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2" role="group" aria-label={t("siteplan.dateLabel")}>
                            {DATE_KEYS.map((d) => (
                                <button
                                    key={d}
                                    onClick={() => setDate(d)}
                                    aria-pressed={date === d}
                                    className={`px-3 py-1 md:py-1.5 text-xs md:text-sm rounded-full border transition-colors ${date === d ? "bg-stone-900 text-white border-stone-900" : "border-stone-300 text-stone-700 hover:border-stone-500"
                                        }`}
                                >
                                    {t(`siteplan.date.${d}`)}
                                </button>
                            ))}
                        </div>

                        <div className="hidden sm:flex flex-wrap gap-x-4 gap-y-2 text-xs md:text-sm text-stone-700" role="group" aria-label={t("siteplan.layers")}>
                            {LAYERS.map((l) => (
                                <label key={l} className="inline-flex items-center gap-1.5 cursor-pointer">
                                    <input type="checkbox" checked={layers[l]} onChange={() => toggle(l)} className="accent-stone-800" />
                                    {t(`siteplan.layer.${l}`)}
                                </label>
                            ))}
                        </div>

                        <ul className="hidden lg:grid grid-cols-2 gap-x-4 gap-y-1 text-xs xl:text-sm">
                            {BUILDING_CATS.map((c) => (
                                <li
                                    key={c}
                                    onMouseEnter={() => setActive(c)}
                                    onMouseLeave={() => setActive(null)}
                                    className={`flex items-center gap-2 cursor-default transition-colors ${active === c ? "text-stone-900 font-medium" : "text-stone-600"}`}
                                >
                                    <span
                                        className="inline-block w-3.5 h-3.5 rounded-sm border border-stone-500 shrink-0"
                                        style={{ background: active === c ? "#c9a46c" : CAT_SWATCH[c] }}
                                    />
                                    {t(`siteplan.b.${c}`)}
                                </li>
                            ))}
                        </ul>

                        <p className="hidden lg:block text-xs md:text-sm text-stone-800 min-h-[1.25rem]">
                            {active ? t(`siteplan.b.${active}`) : <span className="text-stone-500">{t("siteplan.hint")}</span>}
                        </p>

                        <p className="hidden md:block text-xs text-stone-500 leading-relaxed">{t("siteplan.note")}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}

function azToX(az: number) {
    return 8 + ((az - 45) / 270) * 224;
}

function altToY(alt: number) {
    return 96 - (alt / 70) * 84;
}

