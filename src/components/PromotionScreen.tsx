"use client";

import React, { useEffect, useState } from "react";

/** Phase being entered after a successful gate (1..5). */
export type PromotionToPhase = 1 | 2 | 3 | 4 | 5;

const PROMOTION_BY_PHASE: Record<
  PromotionToPhase,
  { status: string; achievement: string; perk: string }
> = {
  1: {
    status: "aeo_validated",
    achievement:
      "congratulations. you've successfully survived the high school filter. you are officially a big fish in a small pond—now go drown in a 2257 spreadsheet.",
    perk: "Weldon Basement access.",
  },
  2: {
    status: "ivey_entry_confirmed",
    achievement:
      "the 48-hour reports and contribution marks are finally yours. you've traded your leisure time for a green tie and a seat in the most prestigious building on western road.",
    perk: "Ivey Green Tie / Contribution Anxiety.",
  },
  3: {
    status: "bay_street_bound",
    achievement:
      "you've secured the summer analyst seat. your commute is now a path-navigation puzzle and your soul belongs to the firm. don't forget the coffee order.",
    perk: "11 PM Salad Allowance.",
  },
  4: {
    status: "full_time_deployment",
    achievement:
      "the return offer is signed. you are officially a professional excel monkey with a six-figure salary you'll never have time to spend. welcome to the bullpen.",
    perk: "Patagonia Vest / Chronic Insomnia.",
  },
 5: {
    status: "king_of_the_hill",
    achievement:
      "you survived the cull. the associates fear you, the board tolerates you, and your bonus is larger than your first house. the view from the top is stark.",
    perk: "Boardroom Sabotage / Golden Parachute.",
  },
};

type Props = {
  toPhase: PromotionToPhase;
  onAccept: () => void;
};

export default function PromotionScreen({ toPhase, onAccept }: Props) {
  const [scanDone, setScanDone] = useState(false);
  const data = PROMOTION_BY_PHASE[toPhase];

  useEffect(() => {
    const t = window.setTimeout(() => setScanDone(true), 2200);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!scanDone) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      e.preventDefault();
      e.stopPropagation();
      onAccept();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scanDone, onAccept]);

  return (
    <div
      className="absolute inset-0 z-[70] flex items-center justify-center p-6"
      style={{ background: "rgba(0,0,0,0.94)" }}
      role="dialog"
      aria-modal="true"
      aria-label="Promotion protocol"
    >
      <div className="scanlines pointer-events-none opacity-50" />
      <div className="relative z-[71] w-full max-w-2xl border border-green-500/60 bg-black/95 px-6 py-8 shadow-[0_0_24px_rgba(34,197,94,0.2)]">
        <pre className="m-0 mb-4 text-center text-sm text-green-500 whitespace-pre keep-case">
          {`[ PROMOTION PROTOCOL :: HR_SYNC ]`}
        </pre>
        <div className="border-t border-dashed border-green-500/40 mb-6" />

        {!scanDone ? (
          <div className="min-h-[8rem] flex flex-col items-center justify-center gap-3">
            <p className="m-0 text-green-500 flicker-soft font-mono text-lg keep-case">
              Scanning Career Profile...
            </p>
            <p className="m-0 text-green-500/50 text-sm blink keep-case">
              [■■■■■■□□□□] indexing credentials
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <p className="m-0 font-mono text-sm text-green-500/80 keep-case">
              {`> [ status :: ${data.status} ]`}
            </p>
            <p className="m-0 text-lg leading-snug text-green-500 keep-case">
              {data.achievement}
            </p>
            <div
              className="border border-green-500/50 px-4 py-3 flicker-soft"
              style={{ background: "rgba(34, 197, 94, 0.06)" }}
            >
              <p className="m-0 text-xs text-green-500/70 mb-1 keep-case">
                unlockable
              </p>
              <p className="m-0 text-green-500 keep-case">
                Unlocked: {data.perk}
              </p>
            </div>
            <p className="m-0 pt-2 text-center text-green-500/90 blink keep-case">
              [ press space to accept promotion ]
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
