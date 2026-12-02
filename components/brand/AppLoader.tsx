"use client";

import { useEffect, useState } from "react";
import { LogoMark } from "@/components/brand/LogoMark";

/** The lines under the logo, shown one after another every 2 seconds, round and round until the app is ready. */
const MESSAGES = ["Getting your projects…", "Loading site details…", "Counting materials and labour…", "Almost ready…"];

/**
 * The loading screen: the logo gently breathing with a soft yellow ring, the app name, a short message that
 * changes every 2 seconds, and a thin moving bar. Shown instead of a blank page while the app connects.
 * `fullScreen` (default) fills the whole screen; set it to false to fill only the page area under the top bar.
 */
export function AppLoader({ fullScreen = true }: { fullScreen?: boolean }) {
    const [step, setStep] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => setStep((s) => s + 1), 2000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className={`flex flex-col items-center justify-center bg-[#F7F7F5] px-6 text-center ${fullScreen ? "min-h-dvh" : "min-h-[60vh]"}`}
        >
            <style>{`
        @keyframes pt-breathe { 0%,100% { transform: scale(1) } 50% { transform: scale(1.06) } }
        @keyframes pt-ring { 0% { transform: scale(1); opacity: .9 } 100% { transform: scale(1.45); opacity: 0 } }
        @keyframes pt-slide { 0% { left: -40% } 100% { left: 100% } }
        @keyframes pt-fade { from { opacity: 0 } to { opacity: 1 } }
        .pt-tile { animation: pt-breathe 1.8s ease-in-out infinite }
        .pt-ring { animation: pt-ring 1.8s ease-out infinite }
        .pt-bar { animation: pt-slide 1.3s ease-in-out infinite }
        .pt-msg { animation: pt-fade .3s ease-out }
        @media (prefers-reduced-motion: reduce) { .pt-tile, .pt-ring, .pt-bar { animation: none } .pt-ring { opacity: 0 } }
      `}</style>

            <div className="pt-tile relative h-24 w-24">
                <LogoMark size={96} />
                <span aria-hidden className="pt-ring absolute inset-0 rounded-[22%] border-2 border-[#FFD25B]" />
            </div>

            <p className="mt-5 text-[17px] font-semibold tracking-tight text-stone-950">projecTracker</p>
            <p key={step} className="pt-msg mt-1.5 h-4 text-xs text-stone-500">
                {MESSAGES[step % MESSAGES.length]}
            </p>

            <div aria-hidden className="relative mt-4 h-0.75 w-30 overflow-hidden rounded-full bg-stone-200">
                <span className="pt-bar absolute inset-y-0 w-[40%] rounded-full bg-stone-950" />
            </div>
        </div>
    );
}