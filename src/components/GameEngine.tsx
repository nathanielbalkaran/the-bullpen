"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import StatHeader from "./StatHeader";
import { EndStateType } from "./EndGameController";
import ExcelAudit from "./ExcelAudit";
import LogoAlign from "./LogoAlign";
import NetworkingTree from "./NetworkingTree";
import A4ResumeModal from "./A4ResumeModal";
import TypewriterText from "./TypewriterText";
import BiosBootSequence from "./BiosBootSequence";
import TerminationScreen, {
  resolveTerminationIncident,
} from "./TerminationScreen";
import MinigameOverlay, {
  selectMinigameForPhase,
  type StatImpact,
  type TerminalMinigameId,
} from "./MinigameOverlay";
import PromotionScreen, { type PromotionToPhase } from "./PromotionScreen";
import {
  INITIAL_STATS, INITIAL_RESUME,
  ChoiceAction, ResumeItem, RandomEvent,
} from "../lib/scenarios";
import { pickRandomFallbackDescription } from "../lib/fallbackPool";
import { validatePhaseTransition } from "../lib/phaseGate";
import { buildTerminationScenario } from "../lib/termination_pool";
import { BULLPEN_ASCII_LOGO } from "../lib/bullpenAsciiLogo";

export { selectMinigameForPhase } from "./MinigameOverlay";

type PhasePromotionPayload = {
  toPhase: number;
  savedPrefetch: RandomEvent[];
  cappedP: number;
  newPf: number;
  newB: number;
  newH: number;
  newK: number;
  updatedLogs: string[];
};

/** Roll threshold: `Math.random() >= this` skips minigame. Use `1` for 100% trigger (testing); `0.2` ≈ 20% production. */
const MINIGAME_ROLL_THRESHOLD = 1;

export function triggerMinigame(phaseId: number): TerminalMinigameId | null {
  if (Math.random() >= MINIGAME_ROLL_THRESHOLD) return null;
  return selectMinigameForPhase(phaseId);
}

const EVENTS_PER_PHASE = 7;
const DEFAULT_RECOVERY_CHOICES: ChoiceAction[] = [
  { text: "run another hour", logText: "added desk time", p_delta: 2, pf_delta: 2, b_delta: 5, h_delta: -2, k_delta: 0 },
  { text: "end session", logText: "closed the machine", p_delta: -2, pf_delta: -2, b_delta: -5, h_delta: 2, k_delta: 0 },
];

type RenderedEvent = {
  eventId: string;
  title: string;
  description: string;
  choices: ChoiceAction[];
  isBoss: boolean;
  asciiArt?: string;
  transitionButtonText?: string;
};

const PHASE_GRAPHICS = [
  `
  [ THE HUNT :: GRADE 12 ]
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  ░ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒ ░
  ░ ▒ ▄▀▀▀▄ ▄▀▀▀▄ ▄▀▀▀▄  ▒ ░
  ░ ▒ █   █ █   █ █   █  ▒ ░
  ░ ▒ ▀▄▄▄▀ ▀▄▄▄▀ ▀▄▄▄▀  ▒ ░
  ░ ▒                    ▒ ░
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  `,
  `
  [ THE GRIND :: WESTERN GATES ]
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  ░                        ░
  ░   █▀▀█        █▀▀█     ░
  ░   █  █ ▀▀▀▀▀▀ █  █     ░
  ░   █  █ W E S T█  █     ░
  ░   █▄▄█        █▄▄█     ░
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  `,
  `
  [ THE ARENA :: IVEY HBA ]
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  ░       █████████        ░
  ░     █████████████      ░
  ░    ████  IVEY ████     ░
  ░    ████       ████     ░
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  `,
  `
  [ THE BULLPEN :: SUMMER INTERN ]
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  ░ ▒▒ █▀▀█ █▀▀█ █▀▀█ ▒▒   ░
  ░ ▒▒ █  █ █  █ █  █ ▒▒   ░
  ░ ▒▒ █▄▄█ █▄▄█ █▄▄█ ▒▒   ░
  ░ ▒▒                ▒▒   ░
  ░ ▒▒ █▀▀█ █▀▀█ █▀▀█ ▒▒   ░
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  `,
  `
  [ THE DEAL :: FULL-TIME ]
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  ░      $$$$$  $$$$$      ░
  ░    $$$$$$$$$$$$$$$$    ░
  ░     $$$ EXECUTIVE$$    ░
  ░        $$$$$$$$        ░
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  `,
  `
  [ THE ENDGAME :: LEGACY ]
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  ░  ███████     ███████   ░
  ░  ██ MD ██   ██ MD ██   ░
  ░  ███████     ███████   ░
  ░         C E O          ░
  ░░░░░░░░░░░░░░░░░░░░░░░░░░
  `
];

const getLocalGrindScenario = (phase: number, turn: number): RandomEvent => {
  const grinds = [
    { t: "The Grind", d: "You spend 4 hours on Calculus homework.", c: [{ text: "Focus completely", logText: "Aced thepset.", p_delta:0, pf_delta:10, b_delta:5, h_delta:-5, k_delta:0 }, { text: "Skim it", logText: "Barely passed.", p_delta:0, pf_delta:-5, b_delta:-5, h_delta:5, k_delta:0 }] },
    { t: "The Grind", d: "You attend a 3-hour accounting lab.", c: [{ text: "Take detailed notes", logText: "Accounting secured.", p_delta:0, pf_delta:10, b_delta:5, h_delta:-5, k_delta:0 }, { text: "Sleep in back", logText: "Missed core concepts.", p_delta:0, pf_delta:-10, b_delta:-10, h_delta:10, k_delta:0 }] },
    { t: "The Grind", d: "You speak in class just to hit your contribution quota.", c: [{ text: "Make a high-conviction point", logText: "Contribution 1.", p_delta:5, pf_delta:5, b_delta:5, h_delta:0, k_delta:0 }, { text: "Repeat what the last guy said", logText: "Contribution 3.", p_delta:-5, pf_delta:0, b_delta:0, h_delta:0, k_delta:0 }] },
    { t: "The Grind", d: "You spend 6 hours aligning logos in a 100-page deck.", c: [{ text: "Check pixel alignment", logText: "Flawless deck.", p_delta:5, pf_delta:10, b_delta:15, h_delta:-10, k_delta:0 }, { text: "Eyeball it", logText: "VP caught a misaligned logo.", p_delta:-10, pf_delta:-15, b_delta:0, h_delta:0, k_delta:0 }] },
    { t: "The Grind", d: "You audit a massive Excel model for circular references.", c: [{ text: "Trace every precedent", logText: "Model is clean.", p_delta:5, pf_delta:10, b_delta:10, h_delta:-5, k_delta:0 }, { text: "Break the link manually", logText: "Model corrupted next week.", p_delta:-15, pf_delta:-20, b_delta:0, h_delta:0, k_delta:0 }] },
    { t: "The Grind", d: "You have a 5-hour client dinner at a Michelin-star restaurant.", c: [{ text: "Close the deal", logText: "Deal inked.", p_delta:15, pf_delta:10, b_delta:10, h_delta:-10, k_delta:50000 }, { text: "Drink too much visually", logText: "Client hesitant.", p_delta:-10, pf_delta:-10, b_delta:0, h_delta:-15, k_delta:-5000 }] },
  ];

  const alts = [
    { t: "The Details", d: "You proofread your AEO essay for the 10th time.", c: [{ text: "Submit it", logText: "Essay sent.", p_delta:5, pf_delta:5, b_delta:0, h_delta:0, k_delta:0 }, { text: "Rewrite the intro", logText: "Last minute panic.", p_delta:5, pf_delta:5, b_delta:10, h_delta:-5, k_delta:0 }] },
    { t: "Networking", d: "You send 5 cold LinkedIn messages to Ivey alums.", c: [{ text: "Send tailored messages", logText: "2 Coffees booked.", p_delta:10, pf_delta:5, b_delta:5, h_delta:0, k_delta:0 }, { text: "Send generic blast", logText: "Left on read.", p_delta:-5, pf_delta:-5, b_delta:0, h_delta:0, k_delta:0 }] },
    { t: "The Labs", d: "You spend Friday night in the Scotiabank Hall basement.", c: [{ text: "Finish the 48-hour report", logText: "Report done.", p_delta:0, pf_delta:15, b_delta:15, h_delta:-10, k_delta:0 }, { text: "Go to The Ceeps instead", logText: "Socialized but failed prep.", p_delta:10, pf_delta:-15, b_delta:-10, h_delta:5, k_delta:-100 }] },
    { t: "The Errand", d: "You go on a coffee run for the Associate.", c: [{ text: "Get the complex orders right", logText: "Associate respects you.", p_delta:10, pf_delta:5, b_delta:0, h_delta:0, k_delta:-15 }, { text: "Forget the oat milk", logText: "Associate is furious.", p_delta:-15, pf_delta:-10, b_delta:5, h_delta:0, k_delta:-15 }] },
    { t: "The Timezone", d: "You take a 1 AM call with the London office.", c: [{ text: "Lead the call", logText: "London team impressed.", p_delta:10, pf_delta:10, b_delta:15, h_delta:-10, k_delta:0 }, { text: "Stay on mute", logText: "No value added.", p_delta:-5, pf_delta:-5, b_delta:0, h_delta:0, k_delta:0 }] },
    { t: "The Boardroom", d: "You present the hostile takeover strategy to the board.", c: [{ text: "Command the room", logText: "Board approves.", p_delta:20, pf_delta:15, b_delta:5, h_delta:0, k_delta:100000 }, { text: "Let the VP talk", logText: "Showed weakness.", p_delta:-15, pf_delta:-5, b_delta:0, h_delta:0, k_delta:0 }] }
  ];

  const g = turn <= 3 ? grinds[Math.min(phase, 5)] : alts[Math.min(phase, 5)];
  return {
    id: `local_grind_${phase}_${turn}`,
    title: g.t,
    description: g.d,
    choices: g.c.map(c => ({
      text: c.text, logText: c.logText,
      p_delta: c.p_delta, pf_delta: c.pf_delta, b_delta: c.b_delta, h_delta: c.h_delta, k_delta: c.k_delta
    }))
  };
};

const ensurePlayableChoices = (choices: ChoiceAction[]): ChoiceAction[] => {
  return choices.length >= 2 ? choices : DEFAULT_RECOVERY_CHOICES;
};

function oracleStatDelta(v: unknown): number {
  if (typeof v === "number" && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) {
    return Math.trunc(Number(v));
  }
  return 0;
}

/** Maps one Oracle JSON row (t, d, c with choice t + s or legacy i) to RandomEvent. */
function mapRawOracleRowToEvent(raw: any, id: string): RandomEvent {
  const choices = Array.isArray(raw?.c) ? raw.c : [];
  const desc = typeof raw?.d === "string" ? raw.d.trim() : "";
  return {
    id,
    title: typeof raw?.t === "string" && raw.t.trim() ? raw.t : "The Grind",
    description: desc,
    choices: ensurePlayableChoices(
      choices.map((c: any) => {
        const st =
          c?.s && typeof c.s === "object"
            ? c.s
            : c?.i && typeof c.i === "object"
              ? c.i
              : {};
        return {
          text: typeof c?.t === "string" ? c.t : "",
          logText:
            typeof c?.f === "string" && c.f.trim()
              ? c.f
              : typeof c?.t === "string"
                ? c.t
                : "action",
          p_delta: oracleStatDelta(st.p),
          pf_delta: oracleStatDelta(st.pf),
          b_delta: oracleStatDelta(st.b),
          h_delta: oracleStatDelta(st.h),
          k_delta: oracleStatDelta(st.k),
        };
      })
    ),
  };
}

/** Hardcoded first beat when entering a phase (covers empty Oracle buffer). */
const PHASE_START_DATA: Partial<Record<number, RandomEvent>> = {
  2: {
    id: "phase_hba1_welcome",
    title: "Welcome to Ivey",
    description:
      "You clear the glass doors into the Ivey atrium. cases are already stacking, coffee chats are currency, and contribution marks hang over every cold call in class. the HBA1 gauntlet does not ease you in; it asks who you are on day one.",
    choices: [
      {
        text: "map the building and find your Section crew",
        logText: "located section and study nodes.",
        p_delta: 5,
        pf_delta: 5,
        b_delta: 2,
        h_delta: 0,
        k_delta: -20,
      },
      {
        text: "skip the tour and start the first 48-hour prep",
        logText: "opened the case pack immediately.",
        p_delta: 0,
        pf_delta: 10,
        b_delta: 8,
        h_delta: -5,
        k_delta: 0,
      },
    ],
  },
};

export default function GameEngine() {
  const [hydrated, setHydrated] = useState(false);
  
  // STATS (1-char mappings for context pruning)
  const [prestige, setPrestige] = useState(INITIAL_STATS.p);
  const [performance, setPerformance] = useState(INITIAL_STATS.pf);
  const [burnout, setBurnout] = useState(INITIAL_STATS.b);
  const [health, setHealth] = useState(INITIAL_STATS.h);
  const [bank, setBank] = useState(INITIAL_STATS.k);
  
  const [targetPrestigeCap, setTargetPrestigeCap] = useState<number | null>(null);

  const [resume, setResume] = useState<ResumeItem[]>(INITIAL_STATS.resume);
  const [lifeLogs, setLifeLogs] = useState<string[]>(INITIAL_STATS.lifeLogs);
  
  const [phaseId, setPhaseId] = useState(0); // 0 = HS, 1 = BMOS, 2 = Ivey, 3 = Intern, 4 = Analyst, 5 = MD
  const [turnCount, setTurnCount] = useState(1);
  
  const [scenario, setScenario] = useState<RandomEvent | null>(null);
  const [currentEvent, setCurrentEvent] = useState<RandomEvent | null>(null);
  const [aiBuffer, setAiBuffer] = useState<RandomEvent[]>([]);
  const [prefetchedBatch, setPrefetchedBatch] = useState<RandomEvent[]>([]);
  const [isFetchingNext, setIsFetchingNext] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const [biosComplete, setBiosComplete] = useState(false);

  const [eventHistory, setEventHistory] = useState<RenderedEvent[]>([]);

  const [activeMiniGame, setActiveMiniGame] = useState<"NetworkingTree" | "LogoAlign" | "ExcelAudit" | null>(null);
  const [pendingChoice, setPendingChoice] = useState<ChoiceAction | null>(null);
  const [terminalMinigame, setTerminalMinigame] = useState<TerminalMinigameId | null>(null);
  const [promotionPayload, setPromotionPayload] = useState<PhasePromotionPayload | null>(
    null
  );
  const promotionContinuationRef = useRef<PhasePromotionPayload | null>(null);
  const [resumeEndState, setResumeEndState] = useState<EndStateType | "DEFAULT" | null>(null);

  const [peakPrestige, setPeakPrestige] = useState(INITIAL_STATS.p);
  const [peakPerformance, setPeakPerformance] = useState(INITIAL_STATS.pf);
  const [maxPhaseReached, setMaxPhaseReached] = useState(0);
  
  // Keyboard active button index for visual feedback
  const [activeKeyIndex, setActiveKeyIndex] = useState<number | null>(null);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const pendingTerminalChoiceRef = useRef<ChoiceAction | null>(null);
  const hasInitializedRef = useRef(false);
  const terminatedRef = useRef(false);
  const oracleControllersRef = useRef<AbortController[]>([]);

  const pushOracleController = useCallback((c: AbortController) => {
    oracleControllersRef.current.push(c);
  }, []);

  const popOracleController = useCallback((c: AbortController) => {
    oracleControllersRef.current = oracleControllersRef.current.filter(
      (x) => x !== c
    );
  }, []);

  const abortAllOracle = useCallback(() => {
    const copy = [...oracleControllersRef.current];
    oracleControllersRef.current = [];
    for (const c of copy) {
      try {
        c.abort();
      } catch {
        /* ignore */
      }
    }
  }, []);

  type ResolveScenarioCtx = { phaseId: number; turnCount: number };

  const resolveValidatedScenario = useCallback(
    (input: any, ctx?: Partial<ResolveScenarioCtx>): RandomEvent => {
      const pId = ctx?.phaseId ?? phaseId;
      const tCount = ctx?.turnCount ?? turnCount;
      const ev: RandomEvent =
        input && typeof input === "object" && Array.isArray(input.choices)
          ? (input as RandomEvent)
          : mapRawOracleRowToEvent(input ?? {}, `validated_${Date.now()}`);
      if (!ev.description.trim()) {
        console.warn(">>> [VALIDATION_FAILURE]: Scenario corrupted. Using fallback.");
        return {
          ...getLocalGrindScenario(pId, tCount),
          id: `fallback_validated_${Date.now()}`,
        };
      }
      return ev;
    },
    [phaseId, turnCount]
  );

  /** Empty or corrupt Oracle rows → local grind fallback; keeps scenario state non-placeholder. */
  const setValidatedScenario = useCallback(
    (rawScenario: any) => {
      setScenario(resolveValidatedScenario(rawScenario));
    },
    [resolveValidatedScenario]
  );

  useEffect(() => { terminalEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [eventHistory, currentEvent, activeMiniGame]);

  useEffect(() => {
    if (!hydrated) return;
    setPeakPrestige((prev) => Math.max(prev, prestige));
    setPeakPerformance((prev) => Math.max(prev, performance));
  }, [hydrated, prestige, performance]);

  useEffect(() => {
    if (!hydrated) return;
    setMaxPhaseReached((prev) => Math.max(prev, phaseId));
  }, [hydrated, phaseId]);

  useEffect(() => {
    const statDead =
      burnout >= 100 ||
      health <= 0 ||
      prestige <= 0 ||
      phaseId > 5;
    if (statDead) {
      terminatedRef.current = true;
      abortAllOracle();
      setIsFetchingNext(false);
    } else {
      terminatedRef.current = false;
    }
  }, [burnout, health, prestige, phaseId, abortAllOracle]);
  useEffect(() => {
    if (!currentEvent) return;
    if (currentEvent.isTermination) return;
    if (currentEvent.isTransition) return;
    if (currentEvent.choices.length >= 2) return;
    setCurrentEvent({
      ...currentEvent,
      choices: DEFAULT_RECOVERY_CHOICES,
    });
  }, [currentEvent]);

  // ---------- Shadow-Oracle Fetch ----------
  const fetchNextPhaseBatch = async (pId: number, tCount: number, p: number, pf: number, b: number, h: number, k: number, logs: string[]) => {
    if (terminatedRef.current) {
      return [];
    }
    setIsFetchingNext(true);

    const phaseNameMap: Record<number, string> = {
      0: 'high_school_applicant', 
      1: 'bmos_undergrad', 
      2: 'hba1_ivey_student', 
      3: 'summer_intern', 
      4: 'full_time_associate', 
      5: 'managing_director'
    };
    const current_phase_name = phaseNameMap[pId] || 'unknown';

    const controller = new AbortController();
    pushOracleController(controller);
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const isAbortLike = (e: unknown) =>
      terminatedRef.current ||
      (e instanceof DOMException && e.name === "AbortError") ||
      (e instanceof Error && e.name === "AbortError");

    try {
      console.log('>>> [FRONTEND]: Triggering Oracle Fetch...');
      const res = await fetch("/api/scenario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phaseId: pId, turnCount: tCount, stats: { p, pf, b, h, k }, lifeLogs: logs.slice(-2), current_phase_name }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (terminatedRef.current) {
        return [];
      }

      if (res.status !== 200) {
        throw new Error("HANDSHAKE_REJECTED");
      }
      const data = await res.json();
      console.log(">>> [ORACLE_DATA]:", data);
      const scenarioArray = data.s || [data]; // fallback

      const events: RandomEvent[] = scenarioArray.map((s: any, idx: number) =>
        mapRawOracleRowToEvent(s, `ai_${pId}_${tCount}_${idx}`)
      );
      
      while(events.length < 3) {
         const fallbackDesc = pickRandomFallbackDescription();
         events.push({ 
           id: `fallback_${Date.now()}_${events.length}`, 
           title: "The Grind", 
           description: fallbackDesc, 
           isFallback: true,
           choices: [
             { text: "run another hour", logText: "added desk time", p_delta: 2, pf_delta: 2, b_delta: 5, h_delta: -2, k_delta: 0 },
             { text: "end session", logText: "closed the machine", p_delta: -2, pf_delta: -2, b_delta: -5, h_delta: 2, k_delta: 0 }
           ] 
         } as any);
      }
      return events.slice(0, 3);
    } catch (e) {
      clearTimeout(timeoutId);
      if (isAbortLike(e)) {
        return [];
      }
      console.log(">>> [ORACLE]: Handshake Failed. Reverting to Local Buffer.");
      const fallbackEvents: RandomEvent[] = Array.from({ length: 3 }).map((_, idx) => {
         const fallbackDesc = pickRandomFallbackDescription();
         return {
           id: `fallback_${Date.now()}_${idx}`,
           title: "The Grind",
           description: fallbackDesc,
           isFallback: true,
           choices: [
             { text: "run another hour", logText: "added desk time", p_delta: 2, pf_delta: 2, b_delta: 5, h_delta: -2, k_delta: 0 },
             { text: "end session", logText: "closed the machine", p_delta: -2, pf_delta: -2, b_delta: -5, h_delta: 2, k_delta: 0 }
           ]
         } as any;
      });
      return fallbackEvents;
    } finally {
      popOracleController(controller);
      if (!terminatedRef.current) {
        setIsFetchingNext(false);
      }
    }
  };

  // "Fall-Back-Or-Die" Oracle handshake — fires immediately on mount
  const startOracle = async () => {
    if (terminatedRef.current) return;

    const controller = new AbortController();
    pushOracleController(controller);
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const isAbortLike = (err: unknown) =>
      terminatedRef.current ||
      (err instanceof DOMException && err.name === "AbortError") ||
      (err instanceof Error && err.name === "AbortError");

    try {
      console.log('>>> [ORACLE]: Initiating handshake...');
      const res = await fetch('/api/scenario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phaseId: phaseId,
          turnCount: turnCount,
          stats: { p: prestige, pf: performance, b: burnout, h: health, k: bank },
          lifeLogs: lifeLogs.slice(-2),
          current_phase_name: 'high_school_applicant',
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (terminatedRef.current) return;

      if (res.status !== 200) throw new Error('ORACLE_OFFLINE');
      const data = await res.json();
      console.log(">>> [ORACLE_DATA]:", data);
      const scenarioArray = data.s || [data];
      const events: RandomEvent[] = scenarioArray.map((s: any, idx: number) =>
        mapRawOracleRowToEvent(s, `ai_0_1_${idx}`)
      );
      if (events.length > 0) {
        const first = resolveValidatedScenario(events[0]);
        setValidatedScenario(first);
        setCurrentEvent(first);
        setAiBuffer(events.slice(1).map((e) => resolveValidatedScenario(e)));
        setIsBooting(false);
      } else {
        throw new Error('EMPTY_BATCH');
      }
    } catch (err) {
      clearTimeout(timeoutId);
      if (isAbortLike(err)) return;
      console.log('>>> [ORACLE]: Handshake Failed. Reverting to Local Buffer.');
      if (terminatedRef.current) return;
      const fallbackDesc = pickRandomFallbackDescription();
      const fallbackEvent: RandomEvent = {
        id: 'fallback_boot',
        title: 'The Grind',
        description: fallbackDesc,
        choices: [
          { text: 'run another hour', logText: 'added desk time', p_delta: 2, pf_delta: 2, b_delta: 5, h_delta: -2, k_delta: 0 },
          { text: 'end session', logText: 'closed the machine', p_delta: -2, pf_delta: -2, b_delta: -5, h_delta: 2, k_delta: 0 }
        ]
      };
      setScenario(fallbackEvent);
      setCurrentEvent(fallbackEvent);
      setIsBooting(false);
    } finally {
      popOracleController(controller);
    }
  };

  /** After a phase transition: load Oracle batch for the new phase (uses correct phaseId, not hardcoded 0). */
  const performPhaseEntryFetch = async (
    pId: number,
    p: number,
    pf: number,
    b: number,
    h: number,
    k: number,
    logs: string[]
  ) => {
    try {
      const batch = await fetchNextPhaseBatch(pId, 1, p, pf, b, h, k, logs);
      if (terminatedRef.current) return;
      if (batch.length > 0) {
        const rctx = { phaseId: pId, turnCount: 1 };
        const first = resolveValidatedScenario(batch[0], rctx);
        setCurrentEvent(first);
        setValidatedScenario(first);
        setAiBuffer(batch.slice(1).map((e) => resolveValidatedScenario(e, rctx)));
      } else {
        console.log(">>> [ORACLE]: Handshake Failed. Reverting to Local Buffer.");
        const fallbackDesc = pickRandomFallbackDescription();
        const fb: RandomEvent = {
          id: "fallback_boot",
          title: "The Grind",
          description: fallbackDesc,
          choices: [
            { text: "run another hour", logText: "added desk time", p_delta: 2, pf_delta: 2, b_delta: 5, h_delta: -2, k_delta: 0 },
            { text: "end session", logText: "closed the machine", p_delta: -2, pf_delta: -2, b_delta: -5, h_delta: 2, k_delta: 0 },
          ],
        };
        setCurrentEvent(fb);
        setScenario(fb);
      }
    } catch (e) {
      console.log(">>> [ORACLE]: Handshake Failed. Reverting to Local Buffer.");
      const fallbackDesc = pickRandomFallbackDescription();
      const fb: RandomEvent = {
        id: "fallback_boot_emergency",
        title: "The Grind",
        description: fallbackDesc,
        choices: [
          { text: "run another hour", logText: "added desk time", p_delta: 2, pf_delta: 2, b_delta: 5, h_delta: -2, k_delta: 0 },
          { text: "end session", logText: "closed the machine", p_delta: -2, pf_delta: -2, b_delta: -5, h_delta: 2, k_delta: 0 },
        ],
      };
      setCurrentEvent(fb);
      setScenario(fb);
    }
  };

  const runAfterPhasePromotion = (
    nextPhase: number,
    savedPrefetch: RandomEvent[],
    cappedP: number,
    newPf: number,
    newB: number,
    newH: number,
    newK: number,
    updatedLogs: string[]
  ) => {
    setPhaseId(nextPhase);
    setTurnCount(1);
    setEventHistory([]);

    const rctx = { phaseId: nextPhase, turnCount: 1 };

    if (nextPhase === 2 && PHASE_START_DATA[2]) {
      const welcome = PHASE_START_DATA[2]!;
      setScenario(welcome);
      setCurrentEvent(welcome);
      if (savedPrefetch.length > 0) {
        setAiBuffer(savedPrefetch.map((e) => resolveValidatedScenario(e, rctx)));
      } else {
        fetchNextPhaseBatch(2, 1, cappedP, newPf, newB, newH, newK, updatedLogs).then(
          (batch) => {
            if (terminatedRef.current) return;
            setAiBuffer(batch.map((e) => resolveValidatedScenario(e, rctx)));
          }
        );
      }
      return;
    }

    if (savedPrefetch.length > 0) {
      const first = resolveValidatedScenario(savedPrefetch[0], rctx);
      setCurrentEvent(first);
      setValidatedScenario(first);
      setAiBuffer(
        savedPrefetch.slice(1).map((e) => resolveValidatedScenario(e, rctx))
      );
    } else {
      performPhaseEntryFetch(nextPhase, cappedP, newPf, newB, newH, newK, updatedLogs);
    }
  };

  const handlePromotionAccept = () => {
    const p = promotionContinuationRef.current;
    promotionContinuationRef.current = null;
    setPromotionPayload(null);
    if (!p || terminatedRef.current) return;
    runAfterPhasePromotion(
      p.toPhase,
      p.savedPrefetch,
      p.cappedP,
      p.newPf,
      p.newB,
      p.newH,
      p.newK,
      p.updatedLogs
    );
  };

  // Hydration / Init — restore saved game state, kick off fetch immediately
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    let shouldFetch = true;
    const saved = localStorage.getItem("bullpen_v8_save");
    if (saved) {
      try {
        const p = JSON.parse(saved);
        setPrestige(p.prestige);
        setPerformance(p.performance || INITIAL_STATS.pf);
        setBurnout(p.burnout);
        setHealth(p.health || INITIAL_STATS.h);
        setBank(p.bank);
        setResume(p.resume || [INITIAL_RESUME]); 
        setLifeLogs(p.lifeLogs || []);
        setPhaseId(p.phaseId || 0);
        setTurnCount(p.turnCount || 1);
        if (p.currentEvent) {
          setCurrentEvent(p.currentEvent);
          setScenario(p.scenario ?? p.currentEvent);
          setAiBuffer(p.aiBuffer || []);
          setPrefetchedBatch(p.prefetchedBatch || []);
          // Saved game has state — skip boot screen immediately
          setIsBooting(false);
          setBiosComplete(true);
          shouldFetch = false;
        }
        setEventHistory(p.eventHistory || []);
        setTargetPrestigeCap(p.targetPrestigeCap || null);
        if (p.promotionPayload) {
          promotionContinuationRef.current = p.promotionPayload;
          setPromotionPayload(p.promotionPayload);
        }
      } catch (e) {
        // Corrupted save — fresh start
        console.error('Save parse error, starting fresh:', e);
      }
    } else {
      setResume([INITIAL_RESUME]);
    }
    setHydrated(true);
    // Fire fetch immediately on mount — runs parallel to BIOS animation
    if (shouldFetch) {
      startOracle();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save changes
  useEffect(() => {
    const aliveEnoughToSave =
      burnout < 100 && phaseId <= 5 && prestige > 0 && health > 0;
    if (hydrated && (currentEvent?.isTermination || aliveEnoughToSave)) {
      localStorage.setItem("bullpen_v8_save", JSON.stringify({
        prestige, performance, burnout, health, bank, resume, lifeLogs, phaseId, turnCount, currentEvent, scenario, aiBuffer, prefetchedBatch, eventHistory, targetPrestigeCap,
        promotionPayload,
      }));
    }
  }, [hydrated, prestige, performance, burnout, health, bank, resume, lifeLogs, phaseId, turnCount, currentEvent, scenario, aiBuffer, prefetchedBatch, eventHistory, targetPrestigeCap, promotionPayload]);

  // ---------- TURN 7 GATES (aligned with validatePhaseTransition) ----------
  const getTurn7Gate = (
    pId: number,
    currP: number,
    currPf: number,
    currB: number,
    currH: number
  ): RandomEvent | null => {
    const passing = validatePhaseTransition(pId, {
      p: currP,
      pf: currPf,
      b: currB,
      h: currH,
    }).ok;

    if (pId === 0) {
      if (passing) {
        return {
          id: "gate_p0",
          title: "The Acceptance Letter",
          description:
            "Six months of waiting. The OUAC portal has updated. Western AEO Confirmed.",
          choices: [
            {
              text: "Open the Portal",
              logText: "[SYS ALERTS] Western AEO Accepted.",
              p_delta: 0,
              pf_delta: 0,
              b_delta: 0,
              h_delta: 0,
              k_delta: 0,
              resumeUnlock: {
                section: "Education",
                title: "High School Diploma",
                company: "Local Secondary",
                location: "Toronto, ON",
                date: "Present",
                bullets: [
                  "Graduated top 5% of class, securing Ivey AEO status.",
                ],
              },
            },
          ],
          isTransition: true,
          transitionButtonText: "ENTER BMOS",
          asciiArt: `[ WESTERN AEO CONFIRMED ]`,
        };
      }
      return {
        id: "gate_p0_fail",
        title: "System Fatal",
        description:
          "AEO Rejected. Access to Ivey Pipeline Severed. Career Terminated.",
        choices: [
          {
            text: "Accept Fate",
            logText: "AEO Denied.",
            p_delta: 0,
            pf_delta: 0,
            b_delta: 0,
            h_delta: 0,
            k_delta: 0,
          },
        ],
        isTransition: true,
        transitionButtonText: "LIQUIDATE",
        asciiArt: `[ FATAL EXCEPTION ]`,
      };
    }
    if (pId === 1) {
      if (passing) {
        return {
          id: "gate_p1",
          title: "The HBA Transition",
          description: "Your 2257 final mark is out. HBA Admission Confirmed.",
          choices: [
            {
              text: "Verify Transcripts",
              logText: "[SYS ALERTS] Ivey Gates Open.",
              p_delta: 0,
              pf_delta: 0,
              b_delta: 0,
              h_delta: 0,
              k_delta: -25000,
              resumeUnlock: {
                section: "Education",
                title: "HBA Candidate",
                company: "Ivey Business School",
                location: "London, ON",
                date: "Present",
                bullets: [
                  "Admitted to prestigious HBA program after maintaining an 80+ average.",
                ],
              },
            },
          ],
          isTransition: true,
          transitionButtonText: "ENTER THE HBA",
          asciiArt: `[ THE IVEY BUILDING ]`,
        };
      }
      return {
        id: "gate_p1_fail",
        title: "System Fatal",
        description:
          "HBA Admission Denied. Relegated to Mid-Tier Generalist Degree.",
        choices: [
          {
            text: "Accept Fate",
            logText: "HBA Denied.",
            p_delta: 0,
            pf_delta: 0,
            b_delta: 0,
            h_delta: 0,
            k_delta: 0,
          },
        ],
        isTransition: true,
        transitionButtonText: "LIQUIDATE",
        asciiArt: `[ FATAL EXCEPTION ]`,
      };
    }
    if (pId === 2) {
      if (passing) {
        return {
          id: "gate_p2",
          title: "The Superday",
          description:
            "You dominated the interviews. Tier-1 summer internship at a megafund secured.",
          choices: [
            {
              text: "Sign the Offer",
              logText: "Tier-1 Internship Secured.",
              p_delta: 20,
              pf_delta: 0,
              b_delta: 0,
              h_delta: 0,
              k_delta: 0,
              resumeUnlock: {
                section: "Work Experience",
                title: "Incoming Summer Analyst",
                company: "Tier-1 Bank",
                location: "New York, NY",
                date: "Incoming",
                bullets: ["Secured highly competitive summer analyst role."],
              },
            },
          ],
          isTransition: true,
          transitionButtonText: "FLY TO NEW YORK (TIER 1)",
          asciiArt: `[ MANHATTAN GRID DETECTED ]`,
        };
      }
      return {
        id: "gate_p2_fail",
        title: "The Superday",
        description:
          "No offer. The room clears out; you're left with a branded water bottle and a dead phone.",
        choices: [
          {
            text: "Close the email",
            logText: "Recruiting season closed empty.",
            p_delta: 0,
            pf_delta: 0,
            b_delta: 0,
            h_delta: 0,
            k_delta: 0,
          },
        ],
        isTransition: true,
        transitionButtonText: "ACKNOWLEDGE",
        asciiArt: `[ NO INTERNSHIP ]`,
      };
    }
    if (pId === 3) {
      if (passing) {
        return {
          id: "gate_p3",
          title: "The Return Offer",
          description:
            "10 weeks done. Secured the Tier-1 Return Offer. Signing Bonus Distributed.",
          choices: [
            {
              text: "Hear the Verdict",
              logText: "Return Offer Secured.",
              p_delta: 15,
              pf_delta: 0,
              b_delta: 0,
              h_delta: 0,
              k_delta: 15000,
              resumeUnlock: {
                section: "Work Experience",
                title: "Investment Banking Analyst",
                company: "Tier-1 Bank",
                location: "New York, NY",
                date: "Present",
                bullets: [
                  "Executed M&A buy-side advisory roles.",
                  "Ranked Top-Tier intern class.",
                ],
              },
            },
          ],
          isTransition: true,
          transitionButtonText: "SIGN THE FULL-TIME CONTRACT",
          asciiArt: `[ THE DESK ]`,
        };
      }
      return {
        id: "gate_p3_fail",
        title: "The Verdict",
        description:
          "Return Offer Denied. The desk moves on without you.",
        choices: [
          {
            text: "Leave the building",
            logText: "Return offer denied.",
            p_delta: 0,
            pf_delta: 0,
            b_delta: 0,
            h_delta: 0,
            k_delta: 0,
          },
        ],
        isTransition: true,
        transitionButtonText: "EXIT",
        asciiArt: `[ NO RETURN OFFER ]`,
      };
    }
    if (pId === 4) {
      if (!passing) {
        return {
          id: "gate_p4_med_fail",
          title: "Occupational Health",
          description:
            "Vitals and burnout crossed internal limits. The firm pulls you from the book.",
          choices: [
            {
              text: "Sign the leave paperwork",
              logText: "Medical leave mandated.",
              p_delta: 0,
              pf_delta: 0,
              b_delta: 0,
              h_delta: 0,
              k_delta: 0,
            },
          ],
          isTransition: true,
          transitionButtonText: "STAND DOWN",
          asciiArt: `[ MEDICAL LEAVE ]`,
        };
      }
      if (currP >= 90 && currPf >= 90) {
        return {
          id: "gate_p4",
          title: "The Exit Ops",
          description:
            "Headhunters swarmed. Megafund PE exit confirmed. The buy-side awaits.",
          choices: [
            {
              text: "Sign $300k Base",
              logText: "Megafund Secured.",
              p_delta: 30,
              pf_delta: 0,
              b_delta: 10,
              h_delta: 0,
              k_delta: 150000,
              resumeUnlock: {
                section: "Work Experience",
                title: "Private Equity Associate",
                company: "MegaFund Capital",
                location: "New York, NY",
                date: "Present",
                bullets: [
                  "Recruited on-cycle to top-tier global megafund.",
                ],
              },
            },
          ],
          isTransition: true,
          transitionButtonText: "ASCEND TO BUY-SIDE",
          asciiArt: `[ CARRIED INTEREST UNLOCKED ]`,
        };
      }
      return {
        id: "gate_p4_alt",
        title: "The Exit Ops",
        description:
          "PE headhunters passed. You are promoted to Associate internally. The grind continues.",
        choices: [
          {
            text: "Take the Promotion",
            logText: "Associate Promotion.",
            p_delta: 10,
            pf_delta: 0,
            b_delta: 20,
            h_delta: 0,
            k_delta: 80000,
            resumeUnlock: {
              section: "Work Experience",
              title: "Investment Banking Associate",
              company: "Current Bank",
              location: "New York, NY",
              date: "Present",
              bullets: ["Promoted internally. Leading execution teams."],
            },
          },
        ],
        isTransition: true,
        transitionButtonText: "CONTINUE THE GRIND",
        asciiArt: `[ INTERNAL PROMOTION ]`,
      };
    }
    if (pId === 5) {
      return {
        id: "gate_p5",
        title: "Career Audit",
        description:
          "Decades of grinding have brought you to the precipice. The Oracle will now calculate your total life value.",
        choices: [
          {
            text: "Submit for Calculation",
            logText: "Final Value Assessed.",
            p_delta: 0,
            pf_delta: 0,
            b_delta: 0,
            h_delta: 0,
            k_delta: 1000000,
          },
        ],
        isTransition: true,
        transitionButtonText: "ARCHIVE TO HALL OF FAME",
        asciiArt: `[ FINAL REVIEW ACCESSED ]`,
      };
    }
    return null;
  };

  const processChoiceOutcome = async (
    choice: ChoiceAction,
    extra?: StatImpact | null
  ) => {
    const ex = extra;
    if (currentEvent) {
       setEventHistory(prev => [...prev, {
         eventId: currentEvent.id, title: currentEvent.title, description: currentEvent.description,
         choices: currentEvent.choices, isBoss: currentEvent.isTransition || false, 
         asciiArt: currentEvent.asciiArt, transitionButtonText: currentEvent.transitionButtonText
       }]);
    }

    // Apply Deltas (scenario + optional terminal minigame layer)
    const newP = Math.max(0, prestige + choice.p_delta + (ex?.p ?? 0));
    const cappedP = targetPrestigeCap !== null ? Math.min(targetPrestigeCap, newP) : newP;
    const newPf = Math.max(0, performance + choice.pf_delta + (ex?.pf ?? 0));
    const newB = Math.max(0, burnout + choice.b_delta + (ex?.b ?? 0));
    const newH = Math.max(0, Math.min(100, health + choice.h_delta + (ex?.h ?? 0)));
    const newK = Math.max(0, bank + choice.k_delta + (ex?.k ?? 0));

    setPrestige(cappedP);
    setPerformance(newPf);
    setBurnout(newB);
    setHealth(newH);
    setBank(newK);

    if (
      newB >= 100 ||
      newH <= 0 ||
      cappedP <= 0
    ) {
      terminatedRef.current = true;
      abortAllOracle();
    }

    const updatedLogs =
      ex?.logLine != null && ex.logLine !== ""
        ? [...lifeLogs, choice.logText, ex.logLine]
        : [...lifeLogs, choice.logText];
    setLifeLogs(updatedLogs);

    if (choice.resumeUnlock) {
      setResume((prev) => !prev.find(r => r.title === choice.resumeUnlock!.title) ? [...prev, choice.resumeUnlock!] : prev);
    }
    
    // Evaluate Transitions vs Next Event
    if (currentEvent?.isTransition) {
        const gateResult = validatePhaseTransition(phaseId, {
          p: cappedP,
          pf: newPf,
          b: newB,
          h: newH,
        });

        if (!gateResult.ok) {
          setAiBuffer([]);
          setPrefetchedBatch([]);
          const term = buildTerminationScenario(gateResult.code);
          setCurrentEvent(term);
          setScenario(term);
          return;
        }

        const nextPhase = phaseId + 1;
        const savedPrefetch = [...prefetchedBatch];

        setAiBuffer([]);
        setPrefetchedBatch([]);

        const promoPayload: PhasePromotionPayload = {
          toPhase: nextPhase,
          savedPrefetch,
          cappedP,
          newPf,
          newB,
          newH,
          newK,
          updatedLogs,
        };

        if (nextPhase >= 1 && nextPhase <= 5) {
          promotionContinuationRef.current = promoPayload;
          setPromotionPayload(promoPayload);
          return;
        }

        runAfterPhasePromotion(
          nextPhase,
          savedPrefetch,
          cappedP,
          newPf,
          newB,
          newH,
          newK,
          updatedLogs
        );
    } else if (turnCount === EVENTS_PER_PHASE - 1) { // Turn 6 
        const gateEvent = getTurn7Gate(phaseId, cappedP, newPf, newB, newH);
        if (gateEvent) {
           setCurrentEvent(gateEvent);
           setTurnCount(turnCount + 1);
        }
    } else {
        const nextTurn = turnCount + 1;
        setTurnCount(nextTurn);
        
        if (nextTurn === 6 && phaseId < 5) {
             fetchNextPhaseBatch(phaseId + 1, 1, cappedP, newPf, newB, newH, newK, updatedLogs).then(batch => {
                 if (terminatedRef.current) return;
                 setPrefetchedBatch(batch);
             });
        }
        
        if (nextTurn % 2 === 0) {
             setCurrentEvent(getLocalGrindScenario(phaseId, nextTurn));
        } else {
             if (aiBuffer.length > 0) {
                 setCurrentEvent(aiBuffer[0]);
                 setAiBuffer(aiBuffer.slice(1));
             } else {
                 setCurrentEvent(getLocalGrindScenario(phaseId, nextTurn));
             }
        }
    }
  };

  const handleChoice = (choice: ChoiceAction) => {
    if (choice.text.includes("Excel")) {
      setActiveMiniGame("ExcelAudit");
      setPendingChoice(choice);
      return;
    }
    if (
      currentEvent?.isTransition ||
      currentEvent?.isTermination
    ) {
      processChoiceOutcome(choice);
      return;
    }
    const roll = triggerMinigame(phaseId);
    if (roll) {
      pendingTerminalChoiceRef.current = choice;
      setTerminalMinigame(roll);
      return;
    }
    processChoiceOutcome(choice);
  };

  const handleChoiceRef = useRef(handleChoice);
  handleChoiceRef.current = handleChoice;

  // ---------- Keyboard input handler (1/2 keys) ----------
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const statDead =
        burnout >= 100 ||
        phaseId > 5 ||
        prestige <= 0 ||
        health <= 0;
      if (
        activeMiniGame ||
        terminalMinigame ||
        promotionPayload ||
        !currentEvent ||
        resumeEndState ||
        currentEvent.isTermination ||
        statDead
      )
        return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      let choiceIndex: number | null = null;
      if (e.key === "1") choiceIndex = 0;
      if (e.key === "2") choiceIndex = 1;

      if (choiceIndex !== null && currentEvent.choices[choiceIndex]) {
        setActiveKeyIndex(choiceIndex);
        setTimeout(() => setActiveKeyIndex(null), 150);
        handleChoiceRef.current(currentEvent.choices[choiceIndex]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeMiniGame,
    terminalMinigame,
    promotionPayload,
    currentEvent,
    resumeEndState,
    burnout,
    health,
    prestige,
    phaseId,
  ]);

  const handleMiniGameComplete = (success: boolean) => {
    processChoiceOutcome(
      {
        text: pendingChoice?.text || "system interrupt",
        logText: `Attempted module`,
        p_delta: success ? 20 : -20,
        pf_delta: success ? 10 : -10,
        b_delta: success ? -5 : 25,
        h_delta: 0,
        k_delta: 0,
        resumeUnlock: success ? pendingChoice?.resumeUnlock : undefined,
      },
      null
    );
    setActiveMiniGame(null);
    setPendingChoice(null);
  };

  const handleMinigameResult = (success: boolean, stats: StatImpact) => {
    void success;
    const choice = pendingTerminalChoiceRef.current;
    pendingTerminalChoiceRef.current = null;
    setTerminalMinigame(null);
    if (choice) processChoiceOutcome(choice, stats);
  };

  const handleRestart = () => {
    localStorage.removeItem("bullpen_v8_save");
    promotionContinuationRef.current = null;
    window.location.reload(); 
  };

  if (!hydrated) return null;

  // STRICT GATE: main UI only after BIOS completes, Oracle boot finishes, and we have real scenario copy (never empty placeholder text)
  if (
    !biosComplete ||
    isBooting ||
    scenario === null ||
    currentEvent === null ||
    !String(scenario.description).trim() ||
    !String(currentEvent.description).trim()
  ) {
    return <BiosBootSequence onComplete={() => { setBiosComplete(true); }} />;
  }

  const isStatDead =
    burnout >= 100 || phaseId > 5 || prestige <= 0 || health <= 0;
  const isTerminated = isStatDead || Boolean(currentEvent?.isTermination);

  if (isTerminated) {
    return (
      <TerminationScreen
        phaseId={phaseId}
        incidentType={resolveTerminationIncident(
          phaseId,
          prestige,
          burnout,
          health
        )}
        prestige={prestige}
        performance={performance}
        burnout={burnout}
        health={health}
        onReboot={handleRestart}
        resume={resume}
        resumePhaseId={maxPhaseReached}
        resumePeakPrestige={peakPrestige}
        resumePeakPerformance={peakPerformance}
        cynicalRemarkOverride={
          currentEvent?.isTermination && !isStatDead
            ? currentEvent.description
            : undefined
        }
        incidentLabel={
          currentEvent?.isTermination && !isStatDead
            ? (currentEvent.asciiArt?.trim() ?? currentEvent.title)
            : undefined
        }
      />
    );
  }

  const isBossEvent = currentEvent.isTransition;
  const showGateAscii = Boolean(currentEvent.asciiArt && isBossEvent);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-[var(--color-term-bg)] p-0 m-0">
      
      {/* HUD Bar Top Utility Button */}
      <button 
         onClick={() => setResumeEndState("DEFAULT")} 
         className="absolute top-4 right-4 z-50 text-sm border border-[var(--color-term-txt)] px-2 py-1 bg-black hover:bg-white hover:text-black transition-all font-bold"
      >
        [ VIEW_RESUME.PDF ]
      </button>

      {/* TERMINAL BORDER CONTAINER */}
      <div className="flex flex-col w-full max-w-5xl h-screen md:h-[95vh] border border-[var(--color-term-txt)] overflow-hidden relative shadow-[0_0_20px_rgba(255,255,255,0.1)]">
        
        {/* HEADER */}
        <div className="w-full flex flex-col justify-center items-center py-2 relative" style={{ minHeight: '20vh' }}>
          <div className="w-full flex justify-center">
            <pre className="ascii-header">{BULLPEN_ASCII_LOGO}</pre>
          </div>
          <p className="keep-case m-0 mb-1 text-center text-[0.8125rem] tracking-wide opacity-60 text-[var(--color-term-txt)]">
            by nathaniel balkaran
          </p>
          <div className="w-full flex justify-center mt-1">
            <pre className="ascii-art text-[var(--color-term-accent)]">
              {PHASE_GRAPHICS[Math.min(phaseId, 5)]}
            </pre>
          </div>
        </div>

        {/* HORIZONTAL DIVIDER */}
        <div className="w-full" style={{ borderTop: '1px solid var(--color-term-txt)' }} />

        {/* FEED */}
        <div className="flex-1 overflow-y-auto w-full px-6 py-4 pb-[10vh]">
          {eventHistory.map((hist, i) => (
              <div key={i} className="mb-12 opacity-50 narrative-text">
                {hist.isBoss && hist.asciiArt && (
                  <pre className="text-white text-xs leading-none whitespace-pre-wrap">{hist.asciiArt}</pre>
                )}
                <h3 className="m-0 mb-2 font-bold">$ {hist.title}</h3>
                <div className="m-0 mb-4 flex">
                  <span className="mr-2 text-[var(--color-term-accent)]">▸</span>
                  <span dangerouslySetInnerHTML={{__html: hist.description}} />
                </div>
                <div className="pl-4 border-l border-[var(--color-term-txt)] flex flex-col gap-2">
                  {hist.choices.map((c, idx) => (
                      <div key={idx}>&gt; user input: {c.text}</div>
                  ))}
                </div>
              </div>
          ))}

          {/* ACTIVE SCENARIO */}
          <div className="mb-8 narrative-text">
              {showGateAscii && (
                <pre className="text-[var(--color-term-txt)] text-sm mb-4">{ currentEvent.asciiArt }</pre>
              )}
              <h2 className="text-2xl font-bold mb-4 flex justify-between">
                <span>$ {currentEvent.title}</span>
                {(currentEvent as any).isFallback && (
                  <span className="text-xs opacity-30 font-normal self-end mb-1">[ local_buffer_active ]</span>
                )}
              </h2>
              <div className="flex mb-8">
                <span className="mr-3 text-[var(--color-term-accent)]">▸</span>
                <div className="m-0"><TypewriterText text={currentEvent.description} speed={20} /></div>
              </div>

              <div className="flex flex-col gap-4 pl-4 border-l border-[var(--color-term-accent)] w-full max-w-lg">
                {terminalMinigame ? (
                  <div className="text-sm opacity-60 italic blink">
                    [ subsystem_minigame :: active — main thread paused ]
                  </div>
                ) : (
                  currentEvent.choices.map((choice, idx) => {
                    const formatRawText = choice.text.replaceAll('_', ' ');
                    const transText = currentEvent.transitionButtonText ? currentEvent.transitionButtonText.replaceAll('_', ' ') : '';
                    const buttonLabel = isBossEvent 
                      ? `> SYS: [ ${transText} ]` 
                      : `> PRESS [${idx + 1}] TO ${formatRawText}`;
                    
                    return (
                      <button 
                        key={idx} 
                        onClick={() => handleChoice(choice)} 
                        className={`btn-command border-none text-left w-full ${activeKeyIndex === idx ? 'key-active' : ''}`}
                      >
                        {buttonLabel}
                      </button>
                    );
                  })
                )}
                {isFetchingNext && !isBossEvent && !terminalMinigame && (
                  <div className="text-sm opacity-50 mt-2 italic blink">Shadow-Oracle computing futures...</div>
                )}
              </div>
          </div>
          <div ref={terminalEndRef} className="h-4" />
        </div>

        {/* BOTTOM HUD */}
        <div className="w-full flex-none">
          <StatHeader phaseId={phaseId} prestige={prestige} performance={performance} burnout={burnout} health={health} bank={bank} />
        </div>

        {activeMiniGame === "ExcelAudit" && (
          <div className="absolute inset-0 z-[55] flex items-center justify-center bg-black/90 p-4">
            <ExcelAudit onComplete={handleMiniGameComplete} />
          </div>
        )}
        {terminalMinigame && (
          <MinigameOverlay
            key={terminalMinigame}
            gameId={terminalMinigame}
            onComplete={handleMinigameResult}
          />
        )}
      </div>

      {resumeEndState && <A4ResumeModal resume={resume} endState={resumeEndState} phaseId={phaseId} onClose={() => setResumeEndState(null)} />}

      {promotionPayload && promotionPayload.toPhase >= 1 && promotionPayload.toPhase <= 5 && (
        <PromotionScreen
          toPhase={promotionPayload.toPhase as PromotionToPhase}
          onAccept={handlePromotionAccept}
        />
      )}
    </div>
  );
}
