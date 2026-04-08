export type ResumeItem = {
  section: "Education" | "Work Experience" | "Projects";
  title: string;
  company: string;
  location: string;
  date: string;
  bullets: string[];
};

export type ChoiceAction = {
  text: string;
  p_delta: number;
  pf_delta: number;
  b_delta: number;
  h_delta: number;
  k_delta: number;
  logText: string;
  resumeUnlock?: ResumeItem;
};

export type RandomEvent = {
  id: string; // generated or static
  title: string;
  description: string;
  choices: ChoiceAction[];
  isTransition?: boolean;
  transitionButtonText?: string;
  asciiArt?: string;
  /** Set by hard gate failure; phase locked until restart */
  isTermination?: boolean;
};

export const INITIAL_RESUME: ResumeItem = {
  section: "Education",
  title: "High School Student",
  company: "Local Secondary",
  location: "Toronto, ON",
  date: "Present",
  bullets: ["Maintain top 10% academic standing.", "Co-founder of Project WhyFi."]
};

export const INITIAL_STATS = {
  p: 10,   // prestige
  pf: 85,  // performance
  b: 0,    // burnout
  h: 100,  // health
  k: 1000, // bank
  resume: [] as ResumeItem[],
  lifeLogs: [] as string[],
  cyclingStreak: 0,
  enduranceEngineActive: false
};
