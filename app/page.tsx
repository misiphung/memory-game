"use client";

import { useState, useEffect, useCallback } from "react";

const ANIMALS = ["🐶", "🐱", "🐸", "🦊", "🐼", "🐨"];

type Card = {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
};

function createDeck(): Card[] {
  return [...ANIMALS, ...ANIMALS]
    .sort(() => Math.random() - 0.5)
    .map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }));
}

export default function MemoryGame() {
  const [cards, setCards] = useState<Card[]>(createDeck);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const handleClick = useCallback(
    (id: number) => {
      if (locked || won) return;

      setCards((prev) => {
        const card = prev[id];
        if (card.flipped || card.matched) return prev;
        const flipped = prev.map((c) => (c.id === id ? { ...c, flipped: true } : c));

        if (selected === null) {
          setSelected(id);
          if (!running) setRunning(true);
          return flipped;
        }

        const first = flipped[selected];
        const second = flipped[id];
        setSelected(null);
        setMoves((m) => m + 1);

        if (first.emoji === second.emoji) {
          const matched = flipped.map((c) =>
            c.id === first.id || c.id === second.id ? { ...c, matched: true } : c
          );
          if (matched.every((c) => c.matched)) {
            setWon(true);
            setRunning(false);
          }
          return matched;
        }

        setLocked(true);
        setTimeout(() => {
          setCards((cs) =>
            cs.map((c) =>
              c.id === first.id || c.id === second.id ? { ...c, flipped: false } : c
            )
          );
          setLocked(false);
        }, 900);
        return flipped;
      });
    },
    [locked, won, running, selected]
  );

  const reset = () => {
    setCards(createDeck());
    setSelected(null);
    setMoves(0);
    setSeconds(0);
    setRunning(false);
    setWon(false);
    setLocked(false);
  };

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-200 to-purple-200 flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold text-purple-700 mb-2 drop-shadow">
        🧠 Memory Spiel
      </h1>
      <p className="text-purple-500 mb-6 text-sm">Finde alle 6 Tierpaare!</p>

      <div className="flex gap-6 mb-6 text-center">
        <div className="bg-white/70 rounded-2xl px-5 py-2 shadow">
          <div className="text-xs text-gray-500">Züge</div>
          <div className="text-2xl font-bold text-purple-600">{moves}</div>
        </div>
        <div className="bg-white/70 rounded-2xl px-5 py-2 shadow">
          <div className="text-xs text-gray-500">Zeit</div>
          <div className="text-2xl font-bold text-purple-600">{fmt(seconds)}</div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-6">
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => handleClick(card.id)}
            className={`w-20 h-20 rounded-2xl text-4xl shadow-md transition-all duration-300 select-none
              ${
                card.matched
                  ? "bg-green-200 scale-95 cursor-default"
                  : card.flipped
                  ? "bg-white"
                  : "bg-purple-400 hover:bg-purple-500 hover:scale-105 active:scale-95"
              }`}
            disabled={card.matched || card.flipped}
            aria-label={card.flipped || card.matched ? card.emoji : "Karte"}
          >
            {card.flipped || card.matched ? card.emoji : "❓"}
          </button>
        ))}
      </div>

      <button
        onClick={reset}
        className="bg-purple-500 hover:bg-purple-600 text-white font-semibold px-6 py-2 rounded-full shadow transition"
      >
        Neu starten 🔄
      </button>

      {won && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-10">
          <div className="bg-white rounded-3xl p-8 text-center shadow-2xl max-w-sm mx-4">
            <div className="text-6xl mb-3">🎉</div>
            <h2 className="text-3xl font-bold text-purple-700 mb-2">Gewonnen!</h2>
            <p className="text-gray-600 mb-1">
              Du hast <strong>{moves} Züge</strong> gebraucht
            </p>
            <p className="text-gray-600 mb-6">
              in <strong>{fmt(seconds)}</strong> Minuten!
            </p>
            <button
              onClick={reset}
              className="bg-purple-500 hover:bg-purple-600 text-white font-semibold px-8 py-3 rounded-full shadow transition text-lg"
            >
              Nochmal spielen! 🎮
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
