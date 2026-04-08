"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";

export default function LogoAlign({ onComplete }: { onComplete: (success: boolean) => void }) {
  const [timeLeft, setTimeLeft] = useState(2.0); // 2 SECONDS!
  const [targetOffset] = useState(() => Math.floor(Math.random() * 400) - 200); // Between -200 and +200
  const [currentPosition, setCurrentPosition] = useState(0); 
  const [failed, setFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleFail = useCallback(() => {
    setFailed(true);
    document.body.classList.add("flash-error");
    
    // synthesized failure beep
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(80, ctx.currentTime);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch(e) {}

    setTimeout(() => {
      document.body.classList.remove("flash-error");
      onComplete(false); 
    }, 1500);
  }, [onComplete]);

  // Timer run down
  useEffect(() => {
    if (failed) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          clearInterval(interval);
          checkWinCondition();
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [failed, currentPosition, targetOffset]);

  const checkWinCondition = useCallback(() => {
    const diff = Math.abs(currentPosition - targetOffset);
    if (diff <= 15) { // within 15px threshold is acceptable
      onComplete(true);
    } else {
      handleFail();
    }
  }, [currentPosition, targetOffset, onComplete, handleFail]);

  // Keypress listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      if (failed) return;

      const increment = 30; // Move 30px per key press

      if (e.key === "ArrowLeft") {
        setCurrentPosition(prev => prev - increment);
      } else if (e.key === "ArrowRight") {
        setCurrentPosition(prev => prev + increment);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [failed]);

  return (
    <div className="flex-center column" style={{ height: "100%", position: "relative" }}>
      <h2 style={{ marginBottom: "0.5rem" }}>ALIGN THE CLIENT LOGOS</h2>
      <div style={{ fontSize: "2rem", marginBottom: "1rem" }} className="blink">
        T-MINUS: {timeLeft.toFixed(1)}s
      </div>
      <p style={{ fontStyle: "italic", marginBottom: "2rem" }}>
        USE [ARROW KEYS] TO ALIGN THE BOTTOM LOGO TO THE TOP REFERENCE
      </p>

      {/* Target Logo */}
      <div 
        ref={containerRef}
        style={{ 
          width: "100%", 
          height: "300px", 
          border: "2px solid var(--charcoal-txt)",
          position: "relative",
          overflow: "hidden"
        }}
      >
        <div style={{ position: "absolute", top: "20%", left: "50%", transform: `translate(calc(-50% + ${targetOffset}px), 0)`, border: "2px dashed var(--charcoal-txt)", padding: "10px", width: "150px", textAlign: "center", background: "#E0E0E0" }}>
          Target Align
        </div>

        {/* Player controlled logo */}
        <div style={{ position: "absolute", top: "60%", left: "50%", transform: `translate(calc(-50% + ${currentPosition}px), 0)`, border: "2px solid var(--charcoal-txt)", padding: "10px", width: "150px", textAlign: "center", background: "#FFFFFF" }}>
          [LOGO_FILE.PNG]
        </div>

        {/* Center Guide Line */}
        <div style={{ position: "absolute", top: 0, left: "50%", width: "1px", height: "100%", borderLeft: "1px dashed rgba(26,26,26, 0.3)" }} />
      </div>

     {failed && (
        <div style={{
          position: "absolute",
          top: "50%",
          color: "red",
          fontSize: "4rem",
          fontWeight: "bold",
          background: "rgba(0,0,0,0.8)",
          padding: "1rem"
        }}>
          PLS FIX
        </div>
      )}
    </div>
  );
}
