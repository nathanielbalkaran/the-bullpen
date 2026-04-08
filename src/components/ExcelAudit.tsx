"use client";

import React, { useState, useEffect, useCallback } from "react";

type AuditCell = { id: number; value: string; isError: boolean };

export default function ExcelAudit({ onComplete }: { onComplete: (success: boolean) => void }) {
  const [grid, setGrid] = useState<AuditCell[]>([]);
  const [timeLeft, setTimeLeft] = useState(4.0);
  const [failed, setFailed] = useState(false);
  const [mdRant, setMdRant] = useState(false);

  // Initialize a random 6x6 grid
  useEffect(() => {
    const errorTypes = ["#REF!", "#VALUE!", "500.00*"]; // * denotes hardcoded instead of a formula text
    const randomError = errorTypes[Math.floor(Math.random() * errorTypes.length)];
    const errorIndex = Math.floor(Math.random() * 36);

    const initialGrid = Array.from({ length: 36 }).map((_, i) => {
      if (i === errorIndex) {
        return { id: i, value: randomError, isError: true };
      }
      // Valid-looking formula numbers
      return { id: i, value: (Math.random() * 1000 + 100).toFixed(2), isError: false };
    });

    setGrid(initialGrid);
  }, []);

  const handleFail = useCallback(() => {
    setFailed(true);
    setMdRant(true);
    document.body.classList.add("flash-error");
    
    // Play a synthesized failure beep
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(100, ctx.currentTime);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch(e) {}

    setTimeout(() => {
      document.body.classList.remove("flash-error");
      onComplete(false); // Signal failure to trigger MD Rant in GameEngine if desired, or handle outcome
      setMdRant(false);
    }, 2500);
  }, [onComplete]);

  // Timer run down
  useEffect(() => {
    if (grid.length === 0 || failed) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          clearInterval(interval);
          handleFail();
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [grid, failed, handleFail]);

  const handleCellClick = (cell: AuditCell) => {
    if (failed) return;

    if (cell.isError) {
      // Success
      onComplete(true);
    } else {
      // Instant fail for bad click
      handleFail();
    }
  };

  if (grid.length === 0) return <div>LOADING AUDIT...</div>;

  return (
    <div className="flex-center column" style={{ height: "100%", position: "relative" }}>
      <h2 style={{ marginBottom: "0.5rem" }}>FIND THE AUDIT ERROR</h2>
      <div style={{ fontSize: "2rem", marginBottom: "1rem" }} className="blink">
        T-MINUS: {timeLeft.toFixed(1)}s
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(6, 1fr)",
        gap: "4px",
        background: "var(--charcoal-txt)",
        padding: "4px",
        border: "4px solid var(--charcoal-txt)"
      }}>
        {grid.map((cell) => (
          <div
            key={cell.id}
            onClick={() => handleCellClick(cell)}
            style={{
              background: "#FFFFFF",
              color: "#000",
              padding: "8px",
              fontFamily: "'Courier New', monospace",
              fontSize: "16px",
              cursor: "pointer",
              textAlign: "right",
              border: "1px solid #CCC"
            }}
          >
            {cell.value}
          </div>
        ))}
      </div>

      {mdRant && (
        <div className="win95-toast" style={{
          position: "absolute",
          top: "30%",
          left: "50%",
          transform: "translate(-50%, -50%) rotate(-5deg)",
          zIndex: 100,
          width: "400px"
        }}>
          <div className="win95-toast-header">
            <span>Microsoft Excel Error</span>
            <span style={{ background: "#C0C0C0", color: "#000", padding: "0 4px", cursor: "pointer" }}>X</span>
          </div>
          <div className="win95-toast-body">
            <div style={{ display: "flex", gap: "1rem" }}>
              <div style={{ color: "red", fontSize: "3rem", fontWeight: "bold" }}>X</div>
              <div>
                <strong>From: MD</strong><br />
                "Are you functionally blind? The hardcode is right there. Pls fix."
              </div>
            </div>
            <div style={{ textAlign: "center", marginTop: "1rem" }}>
              <button disabled>OK</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
