"use client";

import React, { useEffect, useState } from "react";

type StatHeaderProps = {
  phaseId: number;
  prestige: number;
  performance: number;
  burnout: number;
  health: number;
  bank: number;
};

export default function StatHeader({ phaseId, prestige, performance, burnout, health, bank }: StatHeaderProps) {
  const [highlightColor, setHighlightColor] = useState("transparent");

  useEffect(() => {
    setHighlightColor("var(--color-term-accent)");
    const timer = setTimeout(() => setHighlightColor("transparent"), 300);
    return () => clearTimeout(timer);
  }, [prestige, performance, burnout, health, bank, phaseId]);

  const pLabel = phaseId < 4 ? "grades" : "performance";

  return (
    <div 
      className="w-full h-[12vh] border-t border-[var(--color-term-txt)] flex items-center px-4 md:px-8 text-sm md:text-lg md:justify-between"
      style={{
         backgroundColor: highlightColor,
         transition: "background-color 0s" 
      }}
    >
       <div className="font-bold whitespace-nowrap hidden md:block w-32 border-r border-[var(--color-term-txt)] h-full flex items-center">
         phase: {phaseId}/5
       </div>
       
       <div className="flex gap-4 md:gap-8 overflow-hidden w-full md:w-auto justify-between md:justify-end flex-wrap h-full py-2">
          
          <div className="flex flex-col text-left border-l pl-4 border-[var(--color-term-txt)] min-w-[100px]">
             <span className="uppercase text-xs opacity-60">prestige</span>
             <span className="font-bold text-xl">{prestige}</span>
          </div>

          <div className="flex flex-col text-left border-l pl-4 border-[var(--color-term-txt)] min-w-[100px]">
             <span className="uppercase text-xs opacity-60">{pLabel}</span>
             <span className="font-bold text-xl">{performance}</span>
          </div>
          
          <div className="flex flex-col text-left border-l pl-4 border-[var(--color-term-txt)] min-w-[100px] text-[var(--color-term-danger)]">
             <span className="uppercase text-xs opacity-60">burnout</span>
             <span className="font-bold text-xl">{burnout}</span>
          </div>

          <div className="flex flex-col text-left border-l pl-4 border-[var(--color-term-txt)] min-w-[100px] text-green-400">
             <span className="uppercase text-xs opacity-60">health</span>
             <span className="font-bold text-xl">{health}</span>
          </div>
          
          <div className="flex flex-col text-left border-l pl-4 border-[var(--color-term-txt)] min-w-[120px] text-[var(--color-term-accent)]">
             <span className="uppercase text-xs opacity-60">bank</span>
             <span className="font-bold text-xl">${bank.toLocaleString()}</span>
          </div>
       </div>
    </div>
  );
}
