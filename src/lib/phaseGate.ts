/**
 * Hard phase gates: evaluated on transition (post-choice stats).
 * Grades = pf (performance). Prestige / contribution = p.
 */

export type TerminationCode =
  | "AEO_REJECTION"
  | "HBA_REJECTION"
  | "NO_INTERNSHIP_FOUND"
  | "NO_RETURN_OFFER"
  | "MEDICAL_LEAVE_TERMINATION";

export type PhaseGateStats = { p: number; pf: number; b: number; h: number };

export function validatePhaseTransition(
  currentPhaseId: number,
  stats: PhaseGateStats
): { ok: true } | { ok: false; code: TerminationCode } {
  const { p, pf, b, h } = stats;

  if (currentPhaseId === 0) {
    if (pf < 85 || p < 20) return { ok: false, code: "AEO_REJECTION" };
  } else if (currentPhaseId === 1) {
    if (pf < 70 || b > 95) return { ok: false, code: "HBA_REJECTION" };
  } else if (currentPhaseId === 2) {
    if (pf < 50 || p < 30) return { ok: false, code: "NO_INTERNSHIP_FOUND" };
  } else if (currentPhaseId === 3) {
    if (pf < 80 || p < 50) return { ok: false, code: "NO_RETURN_OFFER" };
  } else if (currentPhaseId === 4) {
    if (b > 98 || h < 5) return { ok: false, code: "MEDICAL_LEAVE_TERMINATION" };
  }

  return { ok: true };
}

export function isQualifiedForNextPhase(
  currentPhaseId: number,
  stats: PhaseGateStats
): boolean {
  return validatePhaseTransition(currentPhaseId, stats).ok;
}
