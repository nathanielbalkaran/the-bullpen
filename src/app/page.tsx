"use client";

import { useState } from "react";
import GameEngine from "../components/GameEngine";
import LandingPage from "../components/LandingPage";

export default function Home() {
  const [gameStarted, setGameStarted] = useState(false);

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black">
      {!gameStarted ? (
        <LandingPage onStart={() => setGameStarted(true)} />
      ) : (
        <GameEngine />
      )}
    </div>
  );
}
