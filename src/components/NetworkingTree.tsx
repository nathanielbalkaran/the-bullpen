"use client";

import React, { useState } from "react";

type DialogNode = {
  text: string;
  choices: { text: string; nextNodeId?: number; isSuccess?: boolean; isFail?: boolean }[];
};

const DIALOG_TREE: Record<number, DialogNode> = {
  1: {
    text: "Alum: 'Hey, thanks for reaching out. I've only got 10 minutes before a call. Walk me through your resume.'",
    choices: [
      { text: "Launch into a 5-minute pre-rehearsed elevator pitch.", nextNodeId: 2 }, // Too aggressive
      { text: "Give a 90-second high-level overview of your path to Ivey.", nextNodeId: 3 }, // Good
      { text: "'Oh, I just wanted to learn about you...'", nextNodeId: 4 } // Too passive
    ]
  },
  2: {
    text: "Alum: 'Okay, slow down. I can read your resume. Why do you actually want to do Banking?'",
    choices: [
      { text: "'Because I want to make partner and buy a private jet.'", isFail: true }, // Hardo fail
      { text: "'I enjoy the rigorous analytical environment and advising on complex deals.'", nextNodeId: 5 }
    ]
  },
  3: {
    text: "Alum: 'Nice, kept it brief. So what's your take on the current M&A environment?'",
    choices: [
      { text: "Pitch a generic take you read on the WSJ this morning.", nextNodeId: 5 },
      { text: "Ask his opinion on how high rates are affecting sponsor activity.", nextNodeId: 6 } // Great pivot
    ]
  },
  4: {
    text: "Alum: 'Look, you called me. You need to drive the conversation.'",
    choices: [
      { text: "Apologize profusely.", isFail: true }, // Fail
      { text: "Recover: 'Right, my apologies. Specifically, I wanted to know...'", nextNodeId: 5 } // Recoverable
    ]
  },
  5: {
    text: "Alum: 'Listen, I have to jump. Shoot me your resume and I'll see what I can do.'",
    choices: [
      { text: "Thank him and send it immediately.", isSuccess: true }
    ]
  },
  6: {
    text: "Alum: 'Great question. The debt markets are tight. It's tough right now. Look, I like you. Let me flag your resume for HR.'",
    choices: [
      { text: "Secure the bag. Thank him.", isSuccess: true }
    ]
  }
};

export default function NetworkingTree({ onComplete }: { onComplete: (success: boolean) => void }) {
  const [currentNodeId, setCurrentNodeId] = useState(1);

  const handleChoice = (choice: typeof DIALOG_TREE[1]["choices"][0]) => {
    if (choice.isSuccess) {
      onComplete(true);
    } else if (choice.isFail) {
      onComplete(false);
    } else if (choice.nextNodeId) {
      setCurrentNodeId(choice.nextNodeId);
    }
  };

  const node = DIALOG_TREE[currentNodeId];

  return (
    <div className="flex-center column" style={{ height: "100%", padding: "2rem" }}>
      <h2 style={{ marginBottom: "1rem", borderBottom: "2px solid var(--charcoal-txt)" }}>ALUMNI_CHAT.EXE</h2>
      
      <div style={{ background: "var(--charcoal-txt)", color: "var(--slate-bg)", padding: "1.5rem", width: "100%", fontSize: "1.5rem", marginBottom: "2rem", minHeight: "150px" }}>
        {node.text}
      </div>

      <div className="column gap-md" style={{ width: "100%" }}>
        {node.choices.map((choice, i) => (
          <button key={i} onClick={() => handleChoice(choice)} style={{ textAlign: "left" }}>
            [{i + 1}] {choice.text}
          </button>
        ))}
      </div>
    </div>
  );
}
