"use client";

import React, { useEffect } from "react";
import { ResumeItem } from "../lib/scenarios";

type EndStateType = "LIQUIDATION" | "HR_TRAP" | "LEGACY" | "DEFAULT";

type Props = {
  resume: ResumeItem[];
  onClose: () => void;
  endState?: EndStateType;
  phaseId?: number;
  /** When set, shows peak (or final) prestige / performance on the resume header. */
  careerPeakStats?: { prestige: number; performance: number };
};

const OVERLAY: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  backgroundColor: "rgba(0, 0, 0, 0.85)",
  zIndex: 10050,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  overflowY: "auto",
  padding: "2rem",
};

const PAPER: React.CSSProperties = {
  backgroundColor: "#FFFFFF",
  color: "#000000",
  width: "90vw",
  maxWidth: "800px",
  maxHeight: "85vh",
  padding: "3rem",
  position: "relative",
  fontFamily: "'Georgia', 'Times New Roman', serif",
  fontSize: "14px",
  lineHeight: "1.5",
  textTransform: "none",
  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.6), 0 0 60px rgba(0, 0, 0, 0.3)",
  overflowY: "auto",
  boxSizing: "border-box" as const,
};

const CLOSE_BTN: React.CSSProperties = {
  position: "fixed",
  top: "1rem",
  right: "1.5rem",
  zIndex: 10060,
  background: "transparent",
  color: "#ffffff",
  border: "2px solid #ffffff",
  padding: "6px 14px",
  fontSize: "1rem",
  fontFamily: "'Georgia', 'Times New Roman', serif",
  cursor: "pointer",
  textTransform: "uppercase",
  letterSpacing: "1px",
};

const STAMP_BASE: React.CSSProperties = {
  position: "absolute",
  top: "35%",
  left: "10%",
  transform: "rotate(-22deg)",
  fontSize: "3.5rem",
  fontWeight: "800",
  border: "8px solid",
  padding: "12px 24px",
  pointerEvents: "none",
  zIndex: 10,
  textAlign: "center",
  fontFamily: "'Georgia', 'Times New Roman', serif",
  textTransform: "uppercase",
  letterSpacing: "2px",
  opacity: 0.7,
};

export default function A4ResumeModal({
  resume,
  onClose,
  endState = "DEFAULT",
  phaseId = 0,
  careerPeakStats,
}: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const education = resume.filter(r => r.section === "Education");
  const work = resume.filter(r => r.section === "Work Experience");
  const projects = resume.filter(r => r.section === "Projects");

  const getStamp = (): { text: string; color: string } | null => {
    if (endState === "LIQUIDATION") return { text: "REDACTED", color: "rgba(220, 0, 0, 0.5)" };
    if (endState === "LEGACY") return { text: "CERTIFIED LEGACY", color: "rgba(180, 150, 0, 0.55)" };
    if (endState === "HR_TRAP") return { text: "MID-TIER", color: "rgba(120, 120, 120, 0.45)" };
    return null;
  };

  const getBulletStyle = (): React.CSSProperties => {
    if (endState === "LIQUIDATION") return { textDecoration: "line-through", color: "#cc0000" };
    if (endState === "LEGACY") return { backgroundColor: "#fffde0", fontWeight: 500 };
    return {};
  };

  const stamp = getStamp();

  const toSentenceCase = (text: string) => {
    if (!text) return "";
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };

  const Section = ({ title, items }: { title: string; items: ResumeItem[] }) => {
    if (items.length === 0) return null;
    return (
      <div style={{ marginBottom: "1.5rem" }}>
        <h3 style={{
          borderBottom: "1px solid #000",
          textTransform: "uppercase",
          paddingBottom: "3px",
          fontSize: "12px",
          fontWeight: 700,
          letterSpacing: "1px",
          marginBottom: "0.5rem",
          color: "#000",
        }}>
          {title}
        </h3>
        {items.map((item, idx) => (
          <div key={idx} style={{ marginBottom: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "14px", color: "#000" }}>
              <span>{item.company} <span style={{ fontWeight: 400, color: "#333" }}>| {item.location}</span></span>
              <span style={{ fontWeight: 400, color: "#333", whiteSpace: "nowrap" }}>{item.date}</span>
            </div>
            <div style={{ fontStyle: "normal", marginBottom: "4px", fontSize: "14px", fontWeight: 600, color: "#222" }}>{item.title}</div>
            <ul style={{ margin: 0, paddingLeft: "16px", listStyleType: "disc", color: "#000" }}>
              {item.bullets.map((bullet, bIdx) => (
                <li key={bIdx} style={{ fontSize: "13px", lineHeight: "1.5", marginBottom: "3px", ...getBulletStyle() }}>
                  {toSentenceCase(bullet)}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .resume-paper, .resume-paper *, .resume-paper h1, .resume-paper h2, .resume-paper h3,
        .resume-paper h4, .resume-paper p, .resume-paper div, .resume-paper span,
        .resume-paper li, .resume-paper ul, .resume-paper button {
          font-family: 'Georgia', 'Times New Roman', serif !important;
          text-transform: none !important;
          -webkit-font-smoothing: antialiased !important;
        }
      `}} />
      <button
        onClick={onClose}
        style={CLOSE_BTN}
        onMouseEnter={(e) => { e.currentTarget.style.background = "#ffffff"; e.currentTarget.style.color = "#000000"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#ffffff"; }}
      >
        Close [X]
      </button>

      <div
        style={OVERLAY}
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div className="resume-paper" style={PAPER}>
          {stamp && (
            <div style={{ ...STAMP_BASE, color: stamp.color, borderColor: stamp.color }}>
              {stamp.text}
            </div>
          )}

          <div style={{ textAlign: "center", marginBottom: "0.5rem" }}>
            <h1 style={{ fontSize: "24px", fontWeight: 700, margin: 0, color: "#000", lineHeight: "1.2" }}>
              Candidate 194
            </h1>
            {endState === "DEFAULT" && (
               <div style={{ fontSize: "14px", color: "#555", marginTop: "4px", fontStyle: "italic" }}>
                 [ Active Phase: { ["High School", "Western/BMOS", "Ivey HBA", "Summer Analyst", "Associate/PE", "Managing Director"][Math.min(phaseId, 5)] } ]
               </div>
            )}
            {careerPeakStats && (
              <div style={{
                fontSize: "13px",
                color: "#333",
                marginTop: "10px",
                fontWeight: 600,
                letterSpacing: "0.02em",
              }}>
                Career peak — Prestige: {careerPeakStats.prestige} &nbsp;|&nbsp; Performance: {careerPeakStats.performance}
              </div>
            )}
          </div>

          <div style={{
            textAlign: "center",
            fontSize: "12px",
            color: "#333",
            paddingBottom: "0.75rem",
            marginBottom: "1.5rem",
            lineHeight: "1.6",
          }}>
            <span>candidate.194@corp.mail</span>
            <span style={{ margin: "0 8px", color: "#ccc" }}>|</span>
            <span>(555) 000-0194</span>
            <span style={{ margin: "0 8px", color: "#ccc" }}>|</span>
            <span>linkedin.com/in/candidate194</span>
          </div>

          <Section title="Education" items={education} />
          <Section title="Work Experience" items={work} />
          <Section title="Projects & Extracurriculars" items={projects} />

          {resume.length === 0 && (
            <div style={{ textAlign: "center", padding: "3rem", color: "#999", fontStyle: "italic" }}>
              No entries unlocked yet. Keep playing to build your resume.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
