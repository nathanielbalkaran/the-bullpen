import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

type ScenarioChoice = {
  t: string;
  s: { p: number; pf: number; b: number; h: number; k: number };
  /** Optional one-line consequence log; omit if redundant with choice text */
  f?: string;
};

type ScenarioItem = { t: string; d: string; c: ScenarioChoice[] };

type ScenarioPayload = { s: ScenarioItem[] };

function coerceDelta(v: unknown): number {
  if (typeof v === 'number' && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Math.trunc(Number(v));
  return 0;
}

function normalizeScenarioPayload(data: unknown): ScenarioPayload | null {
  if (!data || typeof data !== 'object' || !('s' in data)) return null;
  const raw = data as { s: unknown };
  if (!Array.isArray(raw.s) || raw.s.length === 0) return null;

  const s: ScenarioItem[] = [];
  for (const item of raw.s) {
    if (!item || typeof item !== 'object') continue;
    const row = item as { t?: unknown; d?: unknown; c?: unknown };
    const t = typeof row.t === 'string' ? row.t : '';
    if (!Array.isArray(row.c)) continue;
    const c: ScenarioChoice[] = [];
    for (const ch of row.c) {
      if (!ch || typeof ch !== 'object') continue;
      const choice = ch as { t?: unknown; f?: unknown; s?: unknown; i?: unknown };
      if (typeof choice.t !== 'string') continue;
      const rawStats =
        choice.s && typeof choice.s === 'object'
          ? (choice.s as Record<string, unknown>)
          : choice.i && typeof choice.i === 'object'
            ? (choice.i as Record<string, unknown>)
            : {};
      const entry: ScenarioChoice = {
        t: choice.t,
        s: {
          p: coerceDelta(rawStats.p),
          pf: coerceDelta(rawStats.pf),
          b: coerceDelta(rawStats.b),
          h: coerceDelta(rawStats.h),
          k: coerceDelta(rawStats.k),
        },
      };
      if (typeof choice.f === 'string' && choice.f.trim() !== '') entry.f = choice.f;
      c.push(entry);
    }
    if (c.length < 2) continue;
    const desc = typeof row.d === 'string' ? row.d.trim() : '';
    if (!desc) continue;
    s.push({ t: t || 'untitled', d: desc, c: c.slice(0, 2) });
  }
  return s.length > 0 ? { s } : null;
}

function staticFallbackBatch(phaseContext: string): ScenarioPayload {
  const recovery: [string, string, { p: number; pf: number; b: number; h: number; k: number }][] = [
    ['retry generation', 'you waited for a clean response.', { p: 0, pf: 1, b: 2, h: -1, k: 0 }],
    ['skip to cached beat', 'you stopped blocking on the api.', { p: 0, pf: 0, b: -1, h: 1, k: 0 }],
  ];
  const mk = (title: string, desc: string): ScenarioItem => ({
    t: title,
    d: desc,
    c: recovery.map(([ct, cf, st]) => ({ t: ct, s: st, f: cf })),
  });
  return {
    s: [
      mk(
        'parse failure',
        'gemini returned text that failed json validation. nothing from this round is booked to your resume. phase context is still ' +
          phaseContext +
          '.'
      ),
      mk(
        'synthetic slot',
        'this card is server-side filler. the model string did not validate, so no live scenario was bound here.'
      ),
      mk(
        'manual close',
        'if this repeats, check server logs for PARSE_ERROR and confirm the gemini model id is enabled for your key.'
      ),
    ],
  };
}

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.error("MISSING_API_KEY");
      return NextResponse.json({ error: "Key not found" }, { status: 500 });
    }
    console.log(">>> [SERVER]: Attempting Gemini 2.5 Flash-Lite Handshake...");

    // Server-only secret — never NEXT_PUBLIC_* (would leak to the client bundle).
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Defensive fallback; this should be unreachable because of MISSING_API_KEY guard above.
      return NextResponse.json({ error: "Key not found" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const body = await req.json();
    const { phaseId, turnCount, stats, lifeLogs, current_phase_name } = body;

    const phaseNames = [
      "Applicant",
      "BMOS Undergrad",
      "HBA1 Ivey",
      "Summer Intern",
      "Analyst",
      "Exit to PE",
    ];
    const phaseContext = phaseNames[Math.min(phaseId, 5)];

    const cleanPhaseName = String(current_phase_name ?? 'unknown').replace(/_/g, ' ');

    const prompt = `
You are the narrative engine for "The Bullpen", a finance-career simulator. Output is procedural copy, not literature.

1. CORE DIRECTIVES
- Tone: cold, analytical, deeply cynical. no metaphors. no flowery prose.
- Length: strictly 2 to 3 sentences per scenario description ("d"). not 1. not 4 or more.
- Style: lowercase English. no underscores anywhere. capitalize only when using these acronyms: AEO, HBA, WCM, DCF, LBO, PE. everything else stays lowercase.
- Reference limit: at most one specific name-drop (club, course, or firm type) per scenario. if you need more than one anchor, compress into one setting rather than listing venues.

2. PHASE-LOCKED CONTEXT MATRIX
You are in phase ${phaseId} only (${current_phase_name} / ${cleanPhaseName}). do not use stressors, goals, or vocabulary from other phases.
Hard leaks (never break these):
- Phase 1: never mention "pls fix" or "please fix" (intern/analyst territory).
- Phase 4: never mention DECA (applicant territory).

Phase 0 (Applicant): DECA regionals; stress of the AEO 500-word essays and the AEO interview; the grind of shifting from a lifeguard chair or a Tim Hortons shift to the laptop.

Phase 1 (BMOS Undergrad): 2257 cases, case comp prep, cold-emailing for WCM / wic / pbsn / wfn / w5; jokes about the line at the ceeps or barney's and the fifty-fifty chance a fake id gets flagged at the door.

Phase 2 (HBA1 Ivey): the ivey building common areas, the 48-hour report deadline, desperation for contribution marks; coffee chats mandatory and exhausting; richmond row (delilah's, jack's, joe kool's) for social survival, not fun.

Phase 3 (Summer Intern): glorified salad runner; navigating the PATH in a sweat-soaked suit; Union Station commute; obsessing over pls fix emails at 11 PM while trying to catch a thirty-second window to network with an md.

Phase 4 (Analyst): title: Analyst. retention. you are an excel/ppt monkey pulling 80-100 hour weeks; DCF models that won't balance; LBO math at 4 AM.

Phase 5 (Exit to PE): objective: private equity exit, the endgame; buy-side transition; liquidating your social life for prestige; final interview rounds for a mega-fund.

Geographic guardrails: western/ivey context is fine (weldon, richmond row, ivey building, spoke, etc.). do not use Scotiabank Hall (Brock). ampm is downtown toronto nightlife only, not london study scenes.

3. PHASE 1 EXAMPLE (validation — match this density, register, and lowercase)
you spent six hours on a 2257 case just to realize your balance sheet is off by forty dollars. the group chat is buzzing about the line at the ceeps, but you still haven't finished your wic stock pitch for tomorrow. either risk the fake id at the door or stay in the weldon basement until the sun comes up.

Current State:
- Phase label: ${phaseContext} (Turn ${turnCount}/7)
- Phase Designation: ${cleanPhaseName}
- Stats: ${JSON.stringify(stats)}
- Recent History / Last Action: ${JSON.stringify(lifeLogs)}

CRITICAL: phase 2 means the player is already in Ivey — do not write "getting in" or AEO admissions as the main hook. phase 4 means analyst track — not intern first-day framing.

Hard Constraints:
- LEGACY SYNC: subtly acknowledge Recent History / Last Action in the batch (fatigue, payoff, or consequence), without breaking phase locks.
- PROHIBITED in narrative fields 'd', 't', and optional 'f': snake_case, underscores, filler words like "stuff" or "things". prefer deliverables, pitchbooks, allocations where relevant.
- OPTIONAL FEEDBACK: if you include "f" on a choice, it must be one punchy sentence (life log), same register.

Instructions:
1. Generate exactly 3 unique, progressive scenarios for this phase; arc from setup toward a phase-gate climax.
2. Exactly 2 choices per scenario.
3. Return ONLY valid minified JSON. No markdown, no preamble.

JSON CONTRACT (non-negotiable):
- The top-level object MUST be: {"s": [ ... ]} where "s" is an array of exactly 3 scenario objects.
- Each scenario object MUST have exactly these keys: "t" (title string), "d" (description string, 2–3 sentences), "c" (choices array).
- Each object in "c" MUST have exactly these keys: "t" (choice text string) and "s" (stat impacts object).
- "s" on a choice MUST be an object with exactly these keys, all integers: "p", "pf", "b", "h", "k" (prestige, performance, burnout, health, bank deltas).
- Optional per choice: "f" (one punchy feedback sentence for the life log). If omitted, only "t" and "s" are required.

Example shape (replace strings and integers with your content):
{"s":[{"t":"title","d":"two or three sentences.","c":[{"t":"choice a","s":{"p":0,"pf":0,"b":0,"h":0,"k":0},"f":"log line."},{"t":"choice b","s":{"p":0,"pf":0,"b":0,"h":0,"k":0}}]}]}
4. Every value in each choice's "s" must be a real integer (not the word "int").

STAT-DRIVEN CONTEXT:
If h (health) < 30: scenario must involve physical collapse or cognitive fog.
If p (prestige) > 90: scenario must involve high-stakes md / principal-deal pressure.
If b (burnout) > 80: scenario must involve isolation and burnout.
`;

    const candidateModels = [
      "gemini-2.5-flash-lite",
      "gemini-2.0-flash-lite",
      "gemini-1.5-flash",
    ];
    const outputTokenBudget = 1200;
    const parseModelJson = (text: string): unknown | null => {
      const sanitized = text.replace(/```json|```/gi, "").trim();
      try {
        return JSON.parse(sanitized);
      } catch {
        const objectStart = sanitized.indexOf("{");
        const objectEnd = sanitized.lastIndexOf("}");
        if (objectStart !== -1 && objectEnd > objectStart) {
          const clipped = sanitized.slice(objectStart, objectEnd + 1);
          try {
            return JSON.parse(clipped);
          } catch {
            return null;
          }
        }
        return null;
      }
    };

    let rawText = "";
    let selectedModelName = candidateModels[0];
    let lastModelError: unknown = null;
    for (const modelName of candidateModels) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            responseMimeType: "application/json",
            maxOutputTokens: outputTokenBudget,
          },
        });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        rawText = response.text();
        selectedModelName = modelName;
        break;
      } catch (modelError) {
        lastModelError = modelError;
        const message = modelError instanceof Error ? modelError.message : String(modelError);
        console.error(`>>> [SERVER]: Model attempt failed (${modelName}):`, message);
        if (!/model\s*not\s*found|404/i.test(message)) {
          throw modelError;
        }
      }
    }
    if (!rawText) throw lastModelError ?? new Error("Gemini returned empty output.");

    const parsedRaw = parseModelJson(rawText);
    const parsedData = normalizeScenarioPayload(parsedRaw);
    if (parsedData && parsedData.s.length >= 1) {
      return NextResponse.json(parsedData);
    }

    console.error(">>> [PARSE_ERROR]: AI sent invalid JSON:", rawText);
    try {
      const repairModel = genAI.getGenerativeModel({
        model: selectedModelName,
        generationConfig: {
          responseMimeType: "application/json",
          maxOutputTokens: 420,
        },
      });
      const repairPrompt = `Return only valid minified JSON. Schema (mandatory key names only):

You MUST return: {"s":[one scenario]}
Each scenario MUST have keys: "t" (title), "d" (description), "c" (array of exactly 2 choices).
Each choice MUST have keys: "t" (text) and "s" (object with integer keys "p","pf","b","h","k" only).
Optional on each choice: "f" (one log sentence).

Example:
{"s":[{"t":"title","d":"desc","c":[{"t":"a","s":{"p":0,"pf":0,"b":0,"h":0,"k":0}},{"t":"b","s":{"p":0,"pf":0,"b":0,"h":0,"k":0}}]}]}

Constraints:
- exactly 1 object in "s", exactly 2 objects in "c"
- phase context: ${cleanPhaseName}
- short lowercase prose
- no markdown fences
- all of p, pf, b, h, k must be integers
`;
      const repairResult = await repairModel.generateContent(repairPrompt);
      const repairResponse = await repairResult.response;
      const repairedRawText = repairResponse.text();
      const repairedNorm = normalizeScenarioPayload(parseModelJson(repairedRawText));
      if (repairedNorm && repairedNorm.s.length >= 1) {
        return NextResponse.json(repairedNorm);
      }
      console.error(">>> [REPAIR_PARSE_ERROR]: Repair response invalid JSON:", repairedRawText);
    } catch (repairError) {
      console.error(">>> [REPAIR_ERROR]: Repair generation failed:", repairError);
    }

    return NextResponse.json(staticFallbackBatch(phaseContext));

  } catch (error) {
    console.error("FULL_API_ERROR:", error);
    console.error(">>> [SERVER]: Gemini Error Details:", error);

    return NextResponse.json(
      { error: "Generation failed", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}