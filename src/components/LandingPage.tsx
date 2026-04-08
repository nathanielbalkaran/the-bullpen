"use client";

import { useCallback, useEffect } from "react";
import { BULLPEN_ASCII_LOGO } from "../lib/bullpenAsciiLogo";

type LandingPageProps = {
  onStart: () => void;
};

export default function LandingPage({ onStart }: LandingPageProps) {
  const handleStart = useCallback(() => {
    onStart();
  }, [onStart]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleStart]);

  return (
    <div className="relative min-h-screen w-full bg-black text-zinc-100 selection:bg-zinc-700 selection:text-white">
      <div className="pointer-events-none absolute bottom-4 left-4 z-10 max-w-[min(100%,28rem)] text-left text-zinc-400">
        <p className="mb-0 keep-case text-[0.95rem] leading-tight!">system diagnostic</p>
        <p className="mb-0 keep-case text-[0.95rem] leading-tight!">───────────────────</p>
        <pre className="ascii-art mt-1 mb-0 text-[clamp(11px,2.4vw,14px)]! leading-tight! text-zinc-300">
          {`mem_check .... ok
prestige_buffer .... loaded
aeo_status .... pending
coffee_levels .... critical`}
        </pre>
      </div>

      <div className="flex min-h-screen w-full flex-col items-center justify-center px-4 py-10">
        <pre
          className="ascii-art mb-2 max-w-full overflow-x-auto text-center text-white text-[clamp(9px,1.35vw,13px)]! leading-[1.08]!"
          aria-hidden
        >
          {BULLPEN_ASCII_LOGO}
        </pre>

        <p className="keep-case mb-4 text-center text-[0.8125rem]! tracking-wide text-zinc-500">
          by nathaniel balkaran
        </p>

        <p className="keep-case mb-10 text-center text-[1.1rem]! tracking-wide text-zinc-400">
          [ version_2.257 :: prestige_edition ]
        </p>

        <div className="mx-auto max-w-2xl space-y-6 text-center">
          <p className="!text-xl !leading-relaxed !tracking-tight text-white">
            the recruitment pipeline is a zero-sum filter. do you have the performance to crack
            canada&apos;s most exclusive business program and secure a seat in the bullpen?
          </p>

          <div className="border border-zinc-800 bg-zinc-900/50 p-4 text-left sm:text-center">
            <p className="mb-2 !text-sm !uppercase !tracking-widest text-zinc-100 opacity-70">
              [ system_notice ]
            </p>
            <p className="!text-sm !leading-relaxed text-zinc-200">
              prestige is a finite resource. burnout is a requirement. academic liquidation is the
              default state for the unprepared.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStart}
          className="mt-12 cursor-pointer border-x-0 border-t-0 border-b border-transparent border-solid bg-transparent px-0 py-1 text-center text-white transition-all hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-400"
        >
          <span className="keep-case">&gt; press [ENTER] to initialize_career_sequence</span>
        </button>
      </div>
    </div>
  );
}
