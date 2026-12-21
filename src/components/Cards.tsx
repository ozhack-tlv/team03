"use client";

import Link from "next/link";
import { useState } from "react";
import type { Card } from "@/lib/quiz";

// Flashcards: tap to flip, then say if you knew it. Cards you did not know come back until you do.
export default function Cards({ reelId, title, cards }: { reelId: number; title: string; cards: Card[] }) {
  const [queue, setQueue] = useState<Card[]>(cards);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [tries, setTries] = useState(0);
  const card = queue[0];

  function answer(knew: boolean) {
    setTries((t) => t + 1);
    setFlipped(false);
    if (knew) {
      setKnownCount((k) => k + 1);
      setQueue((q) => q.slice(1));
    } else {
      setQueue((q) => [...q.slice(1), q[0]]); // back to the end of the pile
    }
  }

  if (!card) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="w-full rounded-3xl bg-gradient-to-br from-pink-500 to-purple-600 p-8 text-white shadow-lg">
          <p className="text-6xl">🏆</p>
          <p className="mt-2 text-2xl font-extrabold">ידעתם את כל הכרטיסיות!</p>
          <p className="mt-1 text-sm opacity-90">
            {cards.length} כרטיסיות, {tries} ניסיונות
          </p>
        </div>
        <div className="flex w-full gap-3">
          <button
            onClick={() => {
              setQueue(cards);
              setKnownCount(0);
              setTries(0);
            }}
            className="flex-1 rounded-full border-2 border-purple-300 py-3 font-extrabold text-mint"
          >
            🔁 עוד סיבוב
          </button>
          <Link href={`/reel/${reelId}/quiz`} className="flex-1 rounded-full bg-gradient-to-l from-pink-500 to-purple-600 py-3 text-center font-extrabold text-white">
            🎯 למיני מבחן
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm font-bold text-muted">
        <bdi>{title}</bdi>
        <span className="rounded-full bg-purple-100 px-3 py-1 text-mint">
          {knownCount}/{cards.length} ידעתי
        </span>
      </div>
      <button
        onClick={() => setFlipped((f) => !f)}
        className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-3xl bg-gradient-to-br from-pink-500 to-purple-600 p-6 text-center text-white shadow-lg transition active:scale-[0.98]"
      >
        {flipped ? (
          <>
            <span className="text-sm font-bold opacity-90">התשובה</span>
            <span className="text-4xl font-black">{card.answer}</span>
            <span className="text-sm opacity-90">{card.sentence}</span>
          </>
        ) : (
          <>
            <span className="text-sm font-bold opacity-90">מה חסר? (לחצו להפוך)</span>
            <span className="text-2xl font-extrabold leading-snug">{card.front}</span>
          </>
        )}
      </button>
      {flipped ? (
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => answer(false)} className="rounded-full border-2 border-pink-400 bg-pink-50 py-3 text-lg font-extrabold text-pink-700">
            😅 לא ידעתי
          </button>
          <button onClick={() => answer(true)} className="rounded-full border-2 border-green-500 bg-green-50 py-3 text-lg font-extrabold text-green-700">
            🎉 ידעתי
          </button>
        </div>
      ) : (
        <p className="text-center text-sm text-dim">חשבו על התשובה, ואז הפכו את הכרטיסייה</p>
      )}
    </div>
  );
}
