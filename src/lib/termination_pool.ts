import type { RandomEvent } from "./scenarios";
import type { TerminationCode } from "./phaseGate";

const POOL: Record<TerminationCode, string[]> = {
  AEO_REJECTION: [
    "the portal refreshed at 2 a.m. western aeo: denied. no appeal window. your guidance counsellor forwards a link to lakehead general arts. the pipeline you imagined ends at a loading spinner.",
    "ivey's algorithm spat back 'insufficient academic profile.' your parents ask if you 'still have that bank thing.' you say you're 'exploring options' while the ouac receipt sits in deleted items.",
    "the rejection letter uses the word 'competitive' four times. your average was fine for everyone except the gate you needed. the dream died in a pdf attachment named offer_letter_final_v3.pdf that never arrived.",
  ],
  HBA_REJECTION: [
    "2257 came back below the line. ivey admissions sends a form letter signed by nobody. you're sorted into the general degree cohort with the people who never pretended they had a shot. the case room might as well be on another planet.",
    "you made the cutoff on paper until the curve moved. burnout sat at ninety-six when the email landed. the hba list posts without your name; the group chat goes quiet when you read it.",
    "commerce continues. the word 'ivey' leaves your linkedin headline by degrees. you still wear the quarter-zip sometimes, like a relic from a religion you weren't baptized into.",
  ],
  NO_INTERNSHIP_FOUND: [
    "career services forwards a list of 'alternative pathways.' your contribution score in class was noted as 'present.' no bank desk will have you; the superday calendar stays blank. the bullpen was always someone else's movie.",
    "the md at the info session remembers your face for zero seconds. offers go to the kids who already had the uncle. you're left with a thank-you-for-applying autoresponder and a shrinking linkedin network.",
    "you replay the case you fumbled until the words lose meaning. recruiting season closes. the only thing in your inbox is a newsletter from a fintech nobody respects.",
  ],
  NO_RETURN_OFFER: [
    "the md didn't even look up from his monitor when he told you there wasn't a spot in the full-time cohort. your performance in the path was noted as 'adequate but uninspired.' the dream of the bulge bracket ends at union station.",
    "hr schedules a fifteen-minute block. 'culture fit' is said once, vaguely. you sign the exit checklist and hand back the badge. the return-offer cohort photo goes up without you—faces you'll never see again at the same salary band.",
    "the feedback doc says 'strong work ethic' and means nothing. your staffer avoids eye contact in the elevator. by friday your email is cut off mid-sentence. the city keeps moving; you don't.",
  ],
  MEDICAL_LEAVE_TERMINATION: [
    "burnout crossed the line before the deal closed. health flatlined into single digits while you were still on the bridge. occupational health 'strongly advises' a leave you can't frame as strategic. the firm thanks you for your service and ghosts the thread.",
    "the attending in emerg asks when you last slept through the night. your heart rate chart looks like a volatility surface. compliance files the medical leave paperwork; your book gets reassigned by morning. you're an appendix in someone else's footnote.",
    "you tried one more all-nighter and the body vetoed it. partners send a fruit basket and a calendar hold called 'wellness check' nobody attends. the machine keeps spinning; you're unhooked from it by force, not choice.",
  ],
};

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

export function buildTerminationScenario(code: TerminationCode): RandomEvent {
  const description = pick(POOL[code]);
  return {
    id: `term_${code}_${Date.now()}`,
    title: "HARD TERMINATION",
    description,
    choices: [],
    isTermination: true,
    asciiArt: `[ ${code} ]`,
  };
}
