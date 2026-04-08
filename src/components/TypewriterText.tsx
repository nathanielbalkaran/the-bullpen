"use client";

import React, { useState, useEffect } from "react";

type TypewriterProps = {
  text: string;
  speed?: number; // MS per char, default 20
  onComplete?: () => void;
};

export default function TypewriterText({ text, speed = 25, onComplete }: TypewriterProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    // Reset when text changes
    setDisplayedText("");
    setIsTyping(true);

    let currentIndex = 0;
    
    let dynamicSpeed = speed;
    if (text.length > 100) {
      dynamicSpeed = speed / 2;
    } else if (text.length < 50) {
      dynamicSpeed = 25;
    }

    // Typewriter interval
    const interval = setInterval(() => {
      if (currentIndex < text.length) {
        setDisplayedText((prev) => text.slice(0, prev.length + 1));
        currentIndex++;
      } else {
        clearInterval(interval);
        setIsTyping(false);
        if (onComplete) onComplete();
      }
    }, dynamicSpeed);

    return () => clearInterval(interval);
  }, [text, speed, onComplete]);

  const handleInterrupt = () => {
    if (isTyping) {
      setDisplayedText(text);
      setIsTyping(false);
      if (onComplete) onComplete();
    }
  };

  return (
    <div onClick={handleInterrupt} style={{ cursor: isTyping ? "pointer" : "default" }}>
      <span dangerouslySetInnerHTML={{ __html: displayedText }} />
      {isTyping && <span className="typewriter-cursor" />}
    </div>
  );
}
