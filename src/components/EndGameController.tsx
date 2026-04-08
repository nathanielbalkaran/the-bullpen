"use client";

import React, { useState, useEffect } from "react";

// --- GLITCH HOOK ---
function useGlitch(initialText: string, durationMs: number = 2000): { glitchedText: string; isComplete: boolean } {
  const [glitchedText, setGlitchedText] = useState(initialText);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const chars = "01010101ABCDEF9X$#@*&^%";
    const cleanTextArray = initialText.split("");
    let isMounted = true;

    const intervalId = setInterval(() => {
      if (!isMounted) return;
      const scrambled = cleanTextArray.map(char => {
        if (char === " " || char === "\n") return char;
        if (Math.random() < 0.15) { 
          return chars[Math.floor(Math.random() * chars.length)];
        }
        return char;
      }).join("");
      
      setGlitchedText(scrambled);
    }, 50);

    const timeoutId = setTimeout(() => {
      if (isMounted) {
        clearInterval(intervalId);
        setGlitchedText(initialText); 
        setIsComplete(true);
      }
    }, durationMs);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, [initialText, durationMs]);

  return { glitchedText, isComplete };
}

// --- ASCIIS ---
const ASCII_LIQUIDATION = `
     .        +          .      .          .
     *      _...----..._       *      .
  .       .'  _  .   _  '. .        .
        /    / \\   / \\    \\    +
 .     |    \\O /   \\O /    |      .
     . |      .-. .-.      |
        \\    /   V   \\    /   .
     .   '.  \\  ___  /  .'         .
           '-.._____..-'
     .      [ SHATTERED MONITOR ]      .
  // SYSTEM FATAL. ASSETS LIQUIDATED. //
`;

const ASCII_HR_TRAP = `
         _______
      .-'       '-.
     /             \\
    |   [|||||]   |
    |   [|||||]   |
    |_____________|
    |             |
    |   A Q U A   |
    |_____________|
       |       |
       |_______|
 [ CORPORATE WATER COOLER ]
  // MID-TIER GENERALIST //
`;

const ASCII_GOLDEN_BULL = `
        \\|/
       .-*-         \\|/
      / /|\\         -*-
     _\\_\\__        /|\\
   .'      '.     
  /          \\
 |   O    O   |
  \\    \\/    /
   '-.____.-'
  // GOLDEN BULL MARKET //
 // TOTAL ASSSET CONTROL //
`;

export type EndStateType = "LIQUIDATION" | "HR_TRAP" | "LEGACY";

type Props = {
  prestige: number;
  burnout: number;
  bank: number;
  terminalHistoryBlob: string;
  onRestart: () => void;
  onViewResume: (endState: EndStateType) => void;
};

export default function EndGameController({ prestige, burnout, bank, terminalHistoryBlob, onRestart, onViewResume }: Props) {
  
  const determineState = (): EndStateType => {
    if (burnout >= 100 || prestige <= 40) return "LIQUIDATION";
    if (prestige > 40 && prestige < 85) return "HR_TRAP";
    return "LEGACY";
  };

  const endState = determineState();
  const { glitchedText, isComplete } = useGlitch(terminalHistoryBlob || "INITIATING TERMINATION SEQUENCE...", 2000);

  // Apply Global Palettes
  useEffect(() => {
    if (isComplete) {
      const root = document.documentElement;
      const scanlines: HTMLElement | null = document.querySelector(".scanlines");

      if (endState === "LIQUIDATION") {
        root.style.setProperty("--color-term-bg", "#0a0000"); 
        root.style.setProperty("--color-term-txt", "#ff3333");
        root.style.setProperty("--color-term-high", "#ffffff");
        root.style.setProperty("--color-term-accent", "#ff0000"); 
      } else if (endState === "LEGACY") {
        root.style.setProperty("--color-term-bg", "#0d0a00"); 
        root.style.setProperty("--color-term-txt", "#FFB300");
        root.style.setProperty("--color-term-high", "#ffffff");
        root.style.setProperty("--color-term-accent", "#FFD700"); 
      } else if (endState === "HR_TRAP") {
        root.style.setProperty("--color-term-bg", "#C5C5C5");   
        root.style.setProperty("--color-term-txt", "#4D4D4D");  
        root.style.setProperty("--color-term-high", "#111111"); 
        root.style.setProperty("--color-term-accent", "#0000FF"); 
        
        if (scanlines) scanlines.style.display = "none";
      }
    }
    
    return () => {
       const root = document.documentElement;
       root.style.removeProperty("--color-term-bg");
       root.style.removeProperty("--color-term-txt");
       root.style.removeProperty("--color-term-high");
       root.style.removeProperty("--color-term-accent");
       const scanlines: HTMLElement | null = document.querySelector(".scanlines");
       if (scanlines) scanlines.style.display = "block";
    };
  }, [isComplete, endState]);

  if (!isComplete) {
    return (
      <div className="flex flex-col items-center justify-center w-full min-h-screen text-center" style={{ padding: "2rem", overflow: "hidden" }}>
         <h1 className="blink" style={{ color: "red", fontSize: "3rem" }}>FATAL_EXCEPTION_0x000F</h1>
         <pre className="keep-case" style={{ whiteSpace: "pre-wrap", wordWrap: "break-word", fontSize: "1.2rem", lineHeight: 1.2, maxWidth: "800px", textAlign: "left" }}>
           {glitchedText}
         </pre>
      </div>
    );
  }

  let ascii = ASCII_LIQUIDATION;
  let title = "LIQUIDATION COMPLETE";
  let sub = "All assets seized. Contract terminated.";
  let rank = "Unemployed / Redacted";
  let legacy = "Total loss of institutional value. Reached 0 exit velocity.";

  if (endState === "LEGACY") {
    ascii = ASCII_GOLDEN_BULL;
    title = "MARKET DOMINANCE ACHIEVED";
    sub = "Certified MD legacy. You control the floor.";
    rank = "Managing Director / Dealmaker";
    legacy = "Prestige ceiling destroyed. Total market leverage attained.";
  } else if (endState === "HR_TRAP") {
    ascii = ASCII_HR_TRAP;
    title = "CORPORATE GHOST";
    sub = "Endless pizza parties. Middle management secured forever.";
    rank = "Senior Analyst / Generalist";
    legacy = "Mediocre performance trapped you in the unpromotable middle tier.";
  }

  let health = "Stable.";
  if (burnout > 80) health = "Prematurely Grey. Ulcers detected. Sleep debt critical.";
  if (burnout >= 100) health = "Complete physical shutdown.";

  return (
    <div className="terminal-scroll flex flex-col items-center w-full text-center" style={{ padding: "1.5rem 2rem 2rem" }}>
      <pre className="keep-case shrinkable" style={{ fontSize: "14px", color: "var(--color-term-accent)", marginBottom: "1rem", marginTop: "0.5rem", textAlign: "center", textTransform: "none" }}>
        {ascii}
      </pre>

      <h1 className="shrinkable text-4xl mb-2 pb-2 text-center w-full max-w-3xl mx-auto" style={{ borderBottom: "4px solid var(--color-term-txt)" }}>{title}</h1>
      <p className="text-xl mb-6 italic text-center">{sub}</p>

      <div className="w-full max-w-3xl mx-auto mb-6 border-2 border-[var(--color-term-accent)] p-4 relative text-left">
        <h2 className="border-b-2 border-dashed border-[var(--color-term-txt)] pb-2 text-2xl text-[var(--color-term-txt)] text-center" style={{ margin: "0.5rem 0" }}>FINAL CAREER ANALYSIS: Candidate_194</h2>
        
        <div className="flex flex-col gap-3 mt-4 text-xl">
          <div><strong>TITLE:</strong> <span className="text-[var(--color-term-accent)]">{rank}</span></div>
          <div><strong>NET WORTH:</strong> <span className="text-[var(--color-term-accent)]">${bank.toLocaleString()}</span></div>
          <div><strong>LEGACY:</strong> <span className="text-[var(--color-term-accent)]">{legacy}</span></div>
          <div><strong>HEALTH:</strong> <span className="text-[var(--color-term-accent)]">{health}</span></div>
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-4 pb-8">
         <button onClick={() => onViewResume(endState)} className="btn-command font-bold bg-[var(--color-term-txt)] text-[var(--color-term-bg)] hover:bg-[var(--color-term-accent)] hover:text-white">
           &gt; PRESS TO PRINT_RESUME.PDF
         </button>
         <button onClick={onRestart} className="btn-command">
           &gt; SYSTEM REBOOT
         </button>
      </div>
    </div>
  );
}
