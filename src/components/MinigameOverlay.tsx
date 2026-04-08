"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type TerminalMinigameId =
  | "ref_hunt"
  | "richmond_row"
  | "aligner"
  | "cold_call"
  | "path_sprint";

export type StatImpact = {
  p?: number;
  pf?: number;
  b?: number;
  h?: number;
  k?: number;
  logLine?: string;
};

/** Story intro lines shown before countdown + gameplay. */
export const MINIGAME_CONTEXT: Record<TerminalMinigameId, string> = {
  ref_hunt:
    "the md is standing behind your chair. find the broken cell before he checks his watch.",
  cold_call:
    "professor harris just locked eyes with you. speak now or your contribution grade dies.",
  richmond_row:
    "barney's is at capacity and your section-mates are watching. be social, but don't blow the 8am lab.",
  path_sprint:
    "urgent: vp coffee chat at brookfield place starts in 120 seconds. navigate the path now.",
  aligner:
    "the slide needs one clean alignment before the send. move fast — the thread is already @here.",
};

type Props = {
  gameId: TerminalMinigameId;
  onComplete: (success: boolean, stats: StatImpact) => void;
};

const MG = {
  text: "#c8ffc8",
  dim: "rgba(200, 255, 200, 0.55)",
  border: "rgba(180, 255, 180, 0.85)",
} as const;

function AsciiFrame({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="minigame-frame flicker-soft mx-auto max-w-lg p-4"
      style={{
        color: MG.text,
        border: `1px solid ${MG.border}`,
        boxShadow: `0 0 12px rgba(0, 255, 100, 0.12)`,
        background: "rgba(0, 0, 0, 0.92)",
      }}
    >
      <pre
        className="m-0 mb-3 text-center whitespace-pre text-[0.95rem] leading-tight"
        style={{ color: MG.text }}
      >
        {`[ ${title} ]`}
      </pre>
      <div className="border-t border-dashed opacity-60 mb-3" style={{ borderColor: MG.border }} />
      {children}
    </div>
  );
}

/* ---------- Game A: #REF! Hunt ---------- */
function RefHuntGame({ onDone }: { onDone: (ok: boolean) => void }) {
  const { grid, refIndex } = useMemo(() => {
    const cells: string[] = [];
    for (let i = 0; i < 25; i++) {
      cells.push(String(Math.floor(1000 + Math.random() * 9000)));
    }
    const ri = Math.floor(Math.random() * 25);
    cells[ri] = "#REF!";
    return { grid: cells, refIndex: ri };
  }, []);

  const [dead, setDead] = useState(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const endedRef = useRef(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (endedRef.current) return;
      endedRef.current = true;
      setDead(true);
      onDoneRef.current(false);
    }, 3000);
    return () => window.clearTimeout(t);
  }, []);

  const pick = (i: number) => {
    if (dead || endedRef.current) return;
    endedRef.current = true;
    setDead(true);
    onDoneRef.current(i === refIndex);
  };

  return (
    <AsciiFrame title="minigame :: ref_hunt">
      <p className="m-0 mb-3 text-[1rem]" style={{ color: MG.dim }}>
        locate #REF! in the 5x5 model. click the fault. 3.0s limit.
      </p>
      <div
        className="grid grid-cols-5 gap-1 font-mono text-sm select-none"
        style={{ color: MG.text }}
      >
        {grid.map((c, i) => (
          <button
            key={i}
            type="button"
            disabled={dead}
            onClick={() => pick(i)}
            className="min-h-[2.25rem] border px-0.5 py-1 hover:bg-green-900/40 disabled:opacity-40 cursor-pointer"
            style={{ borderColor: MG.border, color: MG.text }}
          >
            {c}
          </button>
        ))}
      </div>
    </AsciiFrame>
  );
}

/* ---------- Game B: Richmond Row ---------- */
function RichmondRowGame({ onDone }: { onDone: (ok: boolean) => void }) {
  const posRef = useRef(0);
  const dirRef = useRef(1);
  const rafRef = useRef<number>(0);
  const [pos, setPos] = useState(0);
  const [stopped, setStopped] = useState(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const sweetLo = 40;
  const sweetHi = 60;

  useEffect(() => {
    const tick = () => {
      if (stopped) return;
      let p = posRef.current + dirRef.current * 0.9;
      if (p >= 100) {
        p = 100;
        dirRef.current = -1;
      } else if (p <= 0) {
        p = 0;
        dirRef.current = 1;
      }
      posRef.current = p;
      setPos(p);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [stopped]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (stopped) return;
      if (e.code !== "Space") return;
      e.preventDefault();
      e.stopPropagation();
      setStopped(true);
      const p = posRef.current;
      const ok = p >= sweetLo && p <= sweetHi;
      onDoneRef.current(ok);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stopped]);

  return (
    <AsciiFrame title="minigame :: richmond_row">
      <p className="m-0 mb-3" style={{ color: MG.dim }}>
        slider sweeps the bar. [space] stops in the middle sweet zone (center 20%).
      </p>
      <div
        className="relative h-10 w-full border mb-2"
        style={{ borderColor: MG.border }}
      >
        <div
          className="absolute top-0 bottom-0 opacity-30"
          style={{
            left: `${sweetLo}%`,
            width: `${sweetHi - sweetLo}%`,
            background: MG.text,
          }}
        />
        <div
          className="absolute top-0 bottom-0 w-1 -ml-0.5 bg-white"
          style={{ left: `${pos}%` }}
        />
      </div>
      <pre className="m-0 text-sm" style={{ color: MG.dim }}>
        {`|----[~~~~sweet~~~~]----|`}
      </pre>
    </AsciiFrame>
  );
}

/* ---------- Game C: Aligner ---------- */
const ALIGN_SZ = 7;
const CX = 3;
const CY = 3;

function AlignerGame({ onDone }: { onDone: (ok: boolean) => void }) {
  const start = useMemo(() => {
    let x = CX;
    let y = CY;
    while (x === CX && y === CY) {
      x = Math.floor(Math.random() * ALIGN_SZ);
      y = Math.floor(Math.random() * ALIGN_SZ);
    }
    return { x, y };
  }, []);

  const [lx, setLx] = useState(start.x);
  const [ly, setLy] = useState(start.y);
  const [over, setOver] = useState(false);
  const endedRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (endedRef.current) return;
      endedRef.current = true;
      setOver(true);
      onDoneRef.current(false);
    }, 5000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (over) return;
      let nx = lx;
      let ny = ly;
      if (e.key === "ArrowUp") ny = Math.max(0, ly - 1);
      else if (e.key === "ArrowDown") ny = Math.min(ALIGN_SZ - 1, ly + 1);
      else if (e.key === "ArrowLeft") nx = Math.max(0, lx - 1);
      else if (e.key === "ArrowRight") nx = Math.min(ALIGN_SZ - 1, lx + 1);
      else return;
      e.preventDefault();
      e.stopPropagation();
      setLx(nx);
      setLy(ny);
      if (nx === CX && ny === CY) {
        if (endedRef.current) return;
        endedRef.current = true;
        setOver(true);
        onDoneRef.current(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lx, ly, over]);

  const rows: string[] = [];
  for (let y = 0; y < ALIGN_SZ; y++) {
    let line = "|";
    for (let x = 0; x < ALIGN_SZ; x++) {
      if (x === lx && y === ly) line += "[█]|";
      else if (x === CX && y === CY) line += " ○ |";
      else line += " · |";
    }
    rows.push(line);
  }

  return (
    <AsciiFrame title="minigame :: please_fix_aligner">
      <p className="m-0 mb-2" style={{ color: MG.dim }}>
        move [█] onto the target ○ with arrow keys. 5.0s.
      </p>
      <pre
        className="m-0 text-sm leading-snug whitespace-pre font-mono"
        style={{ color: MG.text }}
      >
        {rows.join("\n")}
      </pre>
    </AsciiFrame>
  );
}

/* ---------- Game D: Cold-Call Defense ---------- */
const WASD = ["w", "a", "s", "d"] as const;
const COLD_CALL_WATCH_MS = 2500;

function ColdCallGame({ onDone }: { onDone: (ok: boolean) => void }) {
  const sequence = useMemo(
    () =>
      Array.from({ length: 6 }, () => WASD[Math.floor(Math.random() * 4)]!),
    []
  );
  const [phase, setPhase] = useState<"watch" | "input" | "done">("watch");
  const [watchProgress, setWatchProgress] = useState(false);
  const [userInput, setUserInput] = useState<string[]>([]);
  const [inputIdx, setInputIdx] = useState(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const isWatching = phase === "watch";

  useEffect(() => {
    if (phase !== "watch") return;
    let raf = 0;
    raf = requestAnimationFrame(() => {
      setWatchProgress(true);
    });
    const t = window.setTimeout(() => {
      setPhase("input");
    }, COLD_CALL_WATCH_MS);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "input") return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (!["w", "a", "s", "d"].includes(k)) return;
      e.preventDefault();
      e.stopPropagation();
      const expect = sequence[inputIdx];
      if (k !== expect) {
        setPhase("done");
        onDoneRef.current(false);
        return;
      }
      setUserInput((prev) => [...prev, k.toUpperCase()]);
      const next = inputIdx + 1;
      if (next >= sequence.length) {
        setPhase("done");
        onDoneRef.current(true);
      } else {
        setInputIdx(next);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, inputIdx, sequence]);

  return (
    <AsciiFrame title="minigame :: cold_call_defense">
      <p className="m-0 mb-2" style={{ color: MG.dim }}>
        memorize the 6-key sequence for {COLD_CALL_WATCH_MS / 1000}s. then type it
        exactly — no peeking.
      </p>
      {isWatching ? (
        <div className="flex flex-col items-center gap-4">
          <span className="animate-pulse font-mono text-sm text-yellow-500">
            [ PROFESSOR IS WATCHING... ]
          </span>
          <div className="w-full max-w-md border-2 border-white px-4 py-3 text-center font-mono text-3xl font-bold tracking-widest text-yellow-400">
            {sequence.map((k) => k.toUpperCase()).join(" - ")}
          </div>
          <div className="mt-1 h-1 w-full max-w-md overflow-hidden rounded bg-gray-800">
            <div
              className="h-full bg-white ease-linear"
              style={{
                width: watchProgress ? "100%" : "0%",
                transition: `width ${COLD_CALL_WATCH_MS}ms linear`,
              }}
            />
          </div>
        </div>
      ) : (
        <div className="text-center">
          <p className="m-0 font-mono text-white">{">"} type response now:</p>
          <p className="m-0 mt-4 min-h-[2rem] font-mono text-2xl tracking-widest text-white">
            {userInput.length > 0 ? userInput.join(" ") : "_"}
          </p>
          <p className="m-0 mt-3 text-sm" style={{ color: MG.dim }}>
            {phase === "done"
              ? "resolving..."
              : `keys ${userInput.length}/6`}
          </p>
        </div>
      )}
    </AsciiFrame>
  );
}

/* ---------- Game E: PATH Sprint ---------- */
type Dir = "left" | "right" | "up";

const PATH_PROMPT_MS = 800;
const PATH_BLACKOUT_MS = 200;

function pathSprintArrow(d: Dir): string {
  if (d === "up") return "[  ^  ]";
  if (d === "left") return "[  <  ]";
  return "[  >  ]";
}

function isArrowKey(e: KeyboardEvent): boolean {
  return (
    e.key === "ArrowLeft" ||
    e.key === "ArrowRight" ||
    e.key === "ArrowUp" ||
    e.key === "ArrowDown"
  );
}

function PathSprintGame({ onDone }: { onDone: (ok: boolean) => void }) {
  const prompts = useMemo(() => {
    const opts: Dir[] = ["left", "right", "up"];
    return Array.from(
      { length: 10 },
      () => opts[Math.floor(Math.random() * 3)]!
    );
  }, []);

  const [idx, setIdx] = useState(0);
  const [blackout, setBlackout] = useState(false);
  const [lives, setLives] = useState(2);
  const [promptNonce, setPromptNonce] = useState(0);
  const [flashRed, setFlashRed] = useState(false);
  const deadlineRef = useRef<number>(0);
  const endedRef = useRef(false);
  const blackoutTimerRef = useRef<number>(0);
  const livesRef = useRef(2);
  livesRef.current = lives;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const fail = useCallback(() => {
    if (endedRef.current) return;
    endedRef.current = true;
    if (blackoutTimerRef.current) {
      window.clearTimeout(blackoutTimerRef.current);
      blackoutTimerRef.current = 0;
    }
    onDoneRef.current(false);
  }, []);

  const registerStrike = useCallback(() => {
    if (endedRef.current || blackout) return;
    const L = livesRef.current;
    if (L <= 0) return;
    const next = L - 1;
    livesRef.current = next;
    setLives(next);
    if (next <= 0) {
      fail();
      return;
    }
    setFlashRed(true);
    window.setTimeout(() => setFlashRed(false), 220);
    setPromptNonce((n) => n + 1);
  }, [blackout, fail]);

  useEffect(() => {
    if (endedRef.current || blackout) return;
    const p = prompts[idx];
    if (!p) return;
    const start = performance.now();
    deadlineRef.current = start + PATH_PROMPT_MS;
    const t = window.setTimeout(() => {
      registerStrike();
    }, PATH_PROMPT_MS);
    return () => window.clearTimeout(t);
  }, [idx, blackout, prompts, registerStrike, promptNonce]);

  useEffect(() => {
    return () => {
      if (blackoutTimerRef.current) window.clearTimeout(blackoutTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (endedRef.current || blackout) return;
      const p = prompts[idx];
      if (!p) return;
      if (!isArrowKey(e)) return;
      e.preventDefault();
      e.stopPropagation();
      const correct =
        (p === "left" && e.key === "ArrowLeft") ||
        (p === "right" && e.key === "ArrowRight") ||
        (p === "up" && e.key === "ArrowUp");
      if (!correct) {
        registerStrike();
        return;
      }
      if (performance.now() > deadlineRef.current) {
        registerStrike();
        return;
      }
      const next = idx + 1;
      if (next >= 10) {
        endedRef.current = true;
        onDoneRef.current(true);
      } else {
        setBlackout(true);
        blackoutTimerRef.current = window.setTimeout(() => {
          blackoutTimerRef.current = 0;
          setBlackout(false);
          setIdx(next);
        }, PATH_BLACKOUT_MS);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [idx, prompts, blackout, registerStrike]);

  const cur = prompts[idx];

  return (
    <AsciiFrame title="minigame :: path_sprint">
      <p className="m-0 mb-2" style={{ color: MG.dim }}>
        10 hits · 0.8s per cue · 0.2s gap · 2 misses max. arrow keys only.
      </p>
      <div className="relative flex min-h-[9rem] items-center justify-center mb-2">
        {flashRed && (
          <div
            className="pointer-events-none absolute inset-0 rounded-sm bg-red-600/45"
            aria-hidden
          />
        )}
        {!blackout && cur ? (
          <pre className="m-0 text-center font-mono text-2xl text-white">
            {pathSprintArrow(cur)}
          </pre>
        ) : null}
      </div>
      <pre className="m-0 text-sm" style={{ color: MG.dim }}>
        {`progress: ${idx}/10 · lives: ${lives}`}
      </pre>
    </AsciiFrame>
  );
}

function impactFor(
  gameId: TerminalMinigameId,
  success: boolean
): StatImpact {
  if (gameId === "ref_hunt") {
    return success
      ? {
          pf: 15,
          logLine: "model balanced. md is satisfied.",
        }
      : {
          pf: -20,
          logLine: "you are now the 'excel liability' of the cohort.",
        };
  }
  if (gameId === "richmond_row") {
    return success
      ? {
          p: 15,
          logLine: "you're the life of the section.",
        }
      : {
          p: -10,
          b: 30,
          logLine: "blacked out. woke up with a 2257 absence penalty.",
        };
  }
  if (gameId === "aligner") {
    return success
      ? {
          pf: 5,
          logLine: "alignment perfect. no further comments.",
        }
      : {
          b: 15,
          logLine:
            "another 'please fix' email arrives. the cycle continues.",
        };
  }
  if (gameId === "cold_call") {
    return success
      ? {
          pf: 20,
          logLine: "brilliant contribution. the professor is nodding.",
        }
      : {
          p: -10,
          pf: -10,
          logLine: "you stammered. the section is cringing.",
        };
  }
  /* path_sprint */
  return success
    ? {
        p: 10,
        logLine: "arrived composed and on time.",
      }
    : {
        p: -10,
        h: -5,
        logLine: "arrived late and drenched in sweat.",
      };
}

export function selectMinigameForPhase(
  phaseId: number
): TerminalMinigameId | null {
  if (phaseId === 0) return null;
  if (phaseId === 1) return "richmond_row";
  if (phaseId === 2) return Math.random() < 0.5 ? "richmond_row" : "cold_call";
  if (phaseId === 3) return Math.random() < 0.5 ? "aligner" : "path_sprint";
  if (phaseId === 4) return Math.random() < 0.5 ? "ref_hunt" : "aligner";
  if (phaseId === 5) return "ref_hunt";
  return null;
}

const INTRO_MS = 2600;
const COUNT_TICK_MS = 900;

function MinigamePreamble({
  gameId,
  children,
}: {
  gameId: TerminalMinigameId;
  children: React.ReactNode;
}) {
  const [stage, setStage] = useState<"intro" | "countdown" | "play">("intro");
  /** path_sprint: 0–2 → 3,2,1; 3 → SPRINT!; then play. others: 0–2 → 3,2,1 then play */
  const [countdownTick, setCountdownTick] = useState(0);
  const pathSprintCountdown = gameId === "path_sprint";
  const countdownLimit = pathSprintCountdown ? 4 : 3;

  useEffect(() => {
    if (stage !== "intro") return;
    const t = window.setTimeout(() => setStage("countdown"), INTRO_MS);
    return () => window.clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    if (stage !== "countdown") return;
    if (countdownTick >= countdownLimit) {
      setStage("play");
      return;
    }
    const t = window.setTimeout(() => setCountdownTick((x) => x + 1), COUNT_TICK_MS);
    return () => window.clearTimeout(t);
  }, [stage, countdownTick, countdownLimit]);

  const ctx = MINIGAME_CONTEXT[gameId];
  const showNumericCountdown = stage === "countdown" && countdownTick < 3;
  const showSprintCall =
    stage === "countdown" && pathSprintCountdown && countdownTick === 3;

  return (
    <>
      {stage === "intro" && (
        <div
          className="mb-4 border px-4 py-3 flicker-soft font-mono text-sm leading-snug"
          style={{
            color: MG.text,
            borderColor: MG.border,
            background: "rgba(0, 24, 8, 0.85)",
            boxShadow: "0 0 14px rgba(0, 255, 80, 0.08)",
          }}
        >
          <p className="m-0 text-green-500 keep-case">{`> ${ctx}`}</p>
        </div>
      )}
      {showNumericCountdown && (
        <div className="mb-6 flex flex-col items-center justify-center min-h-[6rem]">
          <p className="m-0 font-mono text-5xl text-green-500 tabular-nums flicker-soft keep-case">
            {3 - countdownTick}
          </p>
          <p className="m-0 mt-2 text-sm" style={{ color: MG.dim }}>
            {pathSprintCountdown ? "sprint in…" : "deploy in…"}
          </p>
        </div>
      )}
      {showSprintCall && (
        <div className="mb-6 flex flex-col items-center justify-center min-h-[6rem]">
          <p className="m-0 font-mono text-4xl text-green-500 flicker-soft keep-case">
            SPRINT!
          </p>
          <p className="m-0 mt-2 text-sm" style={{ color: MG.dim }}>
            navigate now
          </p>
        </div>
      )}
      {stage === "play" && children}
    </>
  );
}

export default function MinigameOverlay({ gameId, onComplete }: Props) {
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finish = useCallback(
    (success: boolean) => {
      if (doneRef.current) return;
      doneRef.current = true;
      onCompleteRef.current(success, impactFor(gameId, success));
    },
    [gameId]
  );

  return (
    <div
      className="absolute inset-0 z-[60] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.88)" }}
    >
      <div className="scanlines pointer-events-none opacity-70" />
      <div className="relative z-[61] w-full max-w-xl">
        <MinigamePreamble gameId={gameId}>
          <>
            {gameId === "ref_hunt" && <RefHuntGame onDone={finish} />}
            {gameId === "richmond_row" && <RichmondRowGame onDone={finish} />}
            {gameId === "aligner" && <AlignerGame onDone={finish} />}
            {gameId === "cold_call" && <ColdCallGame onDone={finish} />}
            {gameId === "path_sprint" && <PathSprintGame onDone={finish} />}
          </>
        </MinigamePreamble>
      </div>
    </div>
  );
}
