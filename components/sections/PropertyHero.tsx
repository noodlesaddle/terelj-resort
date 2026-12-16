"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/LanguageContext";

// Hero video, compressed and served from the site itself (public/video), with long-lived caching set in
// next.config.ts. Bump the "v1" in the file names when the video changes, so browsers fetch the new one.
// 1080p ≈ 15 MB for large screens, 720p ≈ 8.5 MB for phones and tablets (no audio track; the video is muted).
const VIDEO_LARGE = "/video/hero-v1-1080.mp4";
const VIDEO_SMALL = "/video/hero-v1-720.mp4";
const FALLBACK_IMAGE = "/renders/5.jpg";

export default function PropertyHero() {
    const [isLoaded, setIsLoaded] = useState(false);
    const [playVideo, setPlayVideo] = useState(false);
    const { t } = useLanguage();

    useEffect(() => {
        setIsLoaded(true);
        // Skip the video for visitors who ask for less motion or less data; they keep the still image
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
        setPlayVideo(!reducedMotion && !saveData);
    }, []);

    return (
        <section className="relative h-screen w-full overflow-hidden">
            <Image
                src={FALLBACK_IMAGE}
                alt=""
                fill
                priority
                sizes="100vw"
                quality={75}
                className="object-cover"
            />
            {playVideo && (
                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover"
                >
                    <source src={VIDEO_LARGE} type="video/mp4" media="(min-width: 1024px)" />
                    <source src={VIDEO_SMALL} type="video/mp4" />
                </video>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />

            <div className={`absolute bottom-0 left-0 right-0 px-8 md:px-16 pb-16 md:pb-24 transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}>
                <p className="text-white/80 text-xs md:text-sm uppercase tracking-[0.15em] md:tracking-[0.3em] font-light mb-4 md:mb-6">
                    {t("hero.eyebrow")}
                </p>
                <h1 className="text-white text-[1.75rem] sm:text-5xl md:text-6xl lg:text-[5.5rem] font-bold tracking-tight leading-tight mb-4 md:mb-6">
                    {t("hero.title")}
                </h1>
                <p className="text-white/90 text-lg md:text-xl lg:text-2xl font-light tracking-wide">
                    {t("hero.subtitle")}
                </p>
            </div>
        </section>
    );
}
