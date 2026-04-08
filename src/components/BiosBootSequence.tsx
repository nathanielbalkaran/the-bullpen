"use client";

import React, { useState, useEffect, useRef } from "react";

const BOOT_LINES = [
  "[ BIOS_INIT v4.2.1 ]",
  "[ HARDWARE_CHECK :: CPU OK ]",
  "[ HARDWARE_CHECK :: GPU OK ]",
  "[ MEMORY_SCAN :: 32768 MB DETECTED ]",
  "[ LOADING_KERNEL... ]",
  "",
  "[ MOUNTING_FILESYSTEM :: /dev/bullpen0 ]",
  "[ LOADING_IVEY_OS v2.5.1-FLASH-LITE ]",
  "[ ESTABLISHING_PIPELINE... ]",
  "[ SYNCING_NEURAL_BUFFERS... ]",
  "",
  "[ AUTH :: GEMINI_2.5_FLASH_LITE :: CHANNEL_OPEN ]",
  "[ ORACLE_LINK :: PENDING_REMOTE_ACK ]",
  "[ SHADOW_ORACLE :: STANDBY ]",
  "",
  "[ LOADING_PHASE_MATRIX... ]",
  "[ PHASE_0 :: HIGH_SCHOOL_APPLICANT :: LOADED ]",
  "[ PHASE_1 :: BMOS_UNDERGRAD :: LOADED ]",
  "[ PHASE_2 :: HBA1_IVEY_STUDENT :: LOADED ]",
  "[ PHASE_3 :: SUMMER_INTERN :: LOADED ]",
  "[ PHASE_4 :: FULL_TIME_ASSOCIATE :: LOADED ]",
  "[ PHASE_5 :: MANAGING_DIRECTOR :: LOADED ]",
  "",
  "[ INJECTING_NARRATIVE_CONSTRAINTS... ]",
  "[ PRESTIGE_ENGINE :: ARMED ]",
  "[ BURNOUT_MONITOR :: ARMED ]",
  "[ GATEKEEPER_LOGIC :: STRICT_MODE ]",
  "",
  "[ ALL_SYSTEMS_NOMINAL ]",
  "[ AWAITING_ORACLE_RESPONSE... ]",
];

interface BiosBootSequenceProps {
  onComplete: () => void;
}

export default function BiosBootSequence({ onComplete }: BiosBootSequenceProps) {
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [cursorVisible, setCursorVisible] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  // Fast-scrolling boot lines
  useEffect(() => {
    let lineIndex = 0;

    const interval = setInterval(() => {
      if (lineIndex < BOOT_LINES.length) {
        const line = BOOT_LINES[lineIndex];
        lineIndex++;
        setVisibleLines(prev => [...prev, line]);
      } else {
        clearInterval(interval);
        completedRef.current = true;
      }
    }, 90);

    return () => clearInterval(interval);
  }, []);

  // Blinking cursor
  useEffect(() => {
    const blink = setInterval(() => setCursorVisible(v => !v), 500);
    return () => clearInterval(blink);
  }, []);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "auto" });
  }, [visibleLines]);

  // If boot lines are done, fire onComplete so parent knows BIOS is finished
  const allLinesShown = visibleLines.length >= BOOT_LINES.length;

  useEffect(() => {
    if (allLinesShown) {
      onComplete();
    }
  }, [allLinesShown, onComplete]);

  return (
    <div
      className="flex items-center justify-center h-screen bg-[var(--color-term-bg)] text-[var(--color-term-txt)] p-0 m-0"
      style={{ fontFamily: "'VT323', monospace" }}
    >
      <div
        className="w-full max-w-2xl h-[80vh] overflow-y-auto border border-[var(--color-term-txt)] shadow-[0_0_30px_rgba(255,255,255,0.08)] p-6"
        style={{ scrollbarWidth: "none" }}
      >
        <div className="text-[var(--color-term-accent)] text-lg mb-4 font-bold">
          BULLPEN_BIOS v4.2.1
        </div>
        <div className="border-b border-[var(--color-term-txt)] mb-4 opacity-30" />

        {visibleLines.map((line, i) => (
          <div
            key={i}
            className={`text-sm leading-relaxed ${
              line === "" ? "h-3" : ""
            } ${
              line.includes("OK") || line.includes("NOMINAL") || line.includes("ACTIVE") || line.includes("ARMED")
                ? "text-[var(--color-term-accent)]"
                : line.includes("AWAITING")
                ? "blink"
                : "opacity-70"
            }`}
          >
            {line}
          </div>
        ))}

        {allLinesShown && (
          <div className="mt-4 text-sm blink text-[var(--color-term-accent)]">
            [ WAITING_FOR_ORACLE_HANDSHAKE... ]
          </div>
        )}

        <div className="mt-2 text-lg">
          {cursorVisible ? "█" : " "}
        </div>

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
