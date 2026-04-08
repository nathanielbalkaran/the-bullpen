"use client";

import React, { useEffect, useCallback, useState } from "react";
import A4ResumeModal from "./A4ResumeModal";
import type { ResumeItem } from "../lib/scenarios";

export type TerminationIncident =
  | "vital_collapse"
  | "burnout_saturation"
  | "prestige_insolvency"
  | "phase_boundary_breach";

/** Phases 0–3: resume fed into the shredder. */
const ART_APPLICATION_SHREDDER = `
      ____________________
     |  [ RESUME / CV ]   |
     |                    |
     |  status: REJECTED  |
     |____________________|
        |||  |||  |||  |||
        |||  |||  |||  |||
        / /  / /  / /  / /
`;

/** Phase 4: honorable exit — monitor flatline. */
const ART_BURNOUT_FLATLINE = `
      _____________________
     |  _________________  |
     | |                 | |
     | |  ___/\\_         | |
     | |        \\________| |
     | |_________________| |
     |_____________________|
             [###]
            _______
`;

/** Phase 5: MD betrayal — dagger through the ladder. */
const ART_BACKSTABBER = `
           / \\
          |   |
          |   |
      ____|___|____
     |_____________|
          |   |
      ----|---|---- [MD]
          |   |
      ----|---|---- [VP]
          |   |
      ----|---|---- [AS]
          |   |
`;

/** Universal failure (e.g. vital collapse) — not phase-themed. */
const ART_SKULL_CROSS_KEYS = `
         _______
      .-"       "-.
     /   _     _   \\
    |   (X)   (X)   |
    |    \\  ^  /    |
     \\    '---'    /
      '._       _.'
         "-----"
`;

const PHASE_ROWS: Record<
  number,
  { sourcePhase: string; remark: string }
> = {
  0: {
    sourcePhase: "high_school_applicant",
    remark:
      "the essays were mid. enjoy queens comm.",
  },
  1: {
    sourcePhase: "bmos_undergrad",
    remark:
      "2257 final exam balanced, you didn't. welcome to the weldon basement.",
  },
  2: {
    sourcePhase: "hba1_ivey_student",
    remark:
      "zero contribution marks detected. you were a ghost in the section.",
  },
  3: {
    sourcePhase: "summer_intern",
    remark:
      "the md didn't even remember your name. no return offer issued.",
  },
  4: {
    sourcePhase: "bullpen_analyst",
    remark:
      "you reached the top, but your heart gave out at 4am. at least you kept the vest.",
  },
  5: {
    sourcePhase: "buy_side_exit",
    remark:
      "sabotaged by a senior associate. prestige is a zero-sum game.",
  },
};

function clampPhase(phaseId: number): number {
  return Math.min(Math.max(phaseId, 0), 5);
}

function getTerminationAsciiArt(
  phaseId: number,
  incidentType: TerminationIncident
): string {
  if (incidentType === "vital_collapse") return ART_SKULL_CROSS_KEYS;

  switch (clampPhase(phaseId)) {
    case 0:
    case 1:
    case 2:
    case 3:
      return ART_APPLICATION_SHREDDER;
    case 4:
      return ART_BURNOUT_FLATLINE;
    case 5:
    default:
      return ART_BACKSTABBER;
  }
}

export function resolveTerminationIncident(
  phaseId: number,
  prestige: number,
  burnout: number,
  health: number
): TerminationIncident {
  if (phaseId > 5) return "phase_boundary_breach";
  if (health <= 0) return "vital_collapse";
  if (burnout >= 100) return "burnout_saturation";
  if (prestige <= 0) return "prestige_insolvency";
  return "burnout_saturation";
}

export type TerminationScreenProps = {
  phaseId: number;
  incidentType: TerminationIncident;
  prestige: number;
  performance: number;
  burnout: number;
  health: number;
  onReboot: () => void;
  /** Gate / scenario termination narrative (replaces phase-default remark). */
  cynicalRemarkOverride?: string;
  /** Shown on the incident_id line instead of `incidentType` when set. */
  incidentLabel?: string;
  resume: ResumeItem[];
  /** Highest phase reached this run (drives resume “Active Phase” title). */
  resumePhaseId: number;
  resumePeakPrestige: number;
  resumePeakPerformance: number;
};

export default function TerminationScreen({
  phaseId,
  incidentType,
  prestige,
  performance,
  burnout,
  health,
  onReboot,
  cynicalRemarkOverride,
  incidentLabel,
  resume,
  resumePhaseId,
  resumePeakPrestige,
  resumePeakPerformance,
}: TerminationScreenProps) {
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  const pPhase = clampPhase(phaseId);
  const { sourcePhase, remark } = PHASE_ROWS[pPhase]!;
  const currentPhaseName = sourcePhase;
  const terminationType = incidentLabel ?? incidentType;
  const cynicalRemark = cynicalRemarkOverride ?? remark;
  const currentArtAsset = getTerminationAsciiArt(phaseId, incidentType);

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
        return;
      if (e.key === "v" || e.key === "V") {
        e.preventDefault();
        setIsResumeOpen(true);
        return;
      }
      if (isResumeOpen) return;
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        onReboot();
      }
    },
    [onReboot, isResumeOpen]
  );

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onKeyDown]);

  const p = prestige;
  const pf = performance;
  const b = burnout;
  const h = health;

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black text-red-500 font-mono flex flex-col overflow-x-hidden overflow-y-auto min-h-0 relative"
      role="alert"
      aria-live="assertive"
    >
      <div className="shrink-0 flex justify-end items-start w-full px-4 sm:px-6 pt-4 pb-2">
        <button
          type="button"
          onClick={() => setIsResumeOpen(true)}
          className="z-[10040] text-sm border border-[var(--color-term-txt)] px-2 py-1 bg-black hover:bg-white hover:text-black transition-all font-bold text-[var(--color-term-txt)] shrink-0"
        >
          {">"} press [V] to view_final_resume
        </button>
      </div>

      <div
        className={`mx-auto flex w-full max-w-5xl flex-col items-center min-h-0 flex-1 justify-center px-6 sm:px-10 pb-10 transition-opacity duration-200 ${isResumeOpen ? "opacity-[0.12] pointer-events-none select-none" : "opacity-100"}`}
        aria-hidden={isResumeOpen}
      >
        <div className="w-full text-center border-b border-red-900/50 pb-2 mb-8 shrink-0">
          <span>[ kernel_panic :: failure_detected ]</span>
        </div>

        <pre className="font-mono text-red-500 leading-none mb-8 animate-pulse whitespace-pre text-center keep-case text-[clamp(0.65rem,1.8vw,0.95rem)] m-0 max-w-full overflow-x-auto">
          {currentArtAsset}
        </pre>

        <div className="space-y-4 text-left w-full max-w-xl shrink-0">
          <p>{">"} source_phase :: {currentPhaseName}</p>
          <p>{">"} incident_id :: {terminationType}</p>
          <div className="p-4 bg-red-900/10 border border-red-900/20 italic">
            &quot;{cynicalRemark}&quot;
          </div>
        </div>

        <div className="mt-auto border-t border-red-900/50 pt-4 w-full text-center opacity-70 shrink-0">
          <p>
            final_stats: p({p}) | pf({pf}) | b({b}) | h({h})
          </p>
          <p className="mt-4 animate-bounce">{">>"} press [R] to reboot_system</p>
        </div>
      </div>

      {isResumeOpen && (
        <A4ResumeModal
          resume={resume}
          endState="DEFAULT"
          phaseId={resumePhaseId}
          careerPeakStats={{
            prestige: resumePeakPrestige,
            performance: resumePeakPerformance,
          }}
          onClose={() => setIsResumeOpen(false)}
        />
      )}
    </div>
  );
}
