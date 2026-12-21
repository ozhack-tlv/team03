"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listFixReels, type FixReel } from "@/app/reel/[id]/quiz/actions";

export default function FixList() {
  const [reels, setReels] = useState<FixReel[] | null>(null);
  const [scores, setScores] = useState<{ reelId: number; title: string; score: number; total: number; at: number }[]>([]);

  useEffect(() => {
    let ids: number[] = [];
    try {
      ids = JSON.parse(localStorage.getItem("fixReels") ?? "[]");
    } catch {}
    try {
      setScores(JSON.parse(localStorage.getItem("quizScores") ?? "[]"));
    } catch {}
    listFixReels(ids).then(setReels, () => setReels([]));
  }, []);

  if (!reels) return <p className="text-dim">טוען...</p>;
  const progress = scores.length > 0 && (
    <section className="flex flex-col gap-2">
      <h2 className="text-xl font-extrabold text-paper">📈 ההתקדמות שלי</h2>
      <ul className="flex flex-col gap-2">
        {scores.slice(0, 10).map((s) => (
          <li key={s.at}>
            <Link href={`/reel/${s.reelId}/quiz`} className="flex items-center gap-3 rounded-2xl border-2 border-purple-200 bg-white p-3 text-paper">
              <bdi className="flex-1 font-bold">{s.title}</bdi>
              <span className={`rounded-full px-3 py-1 text-sm font-extrabold ${s.score === s.total ? "bg-green-100 text-green-700" : "bg-pink-100 text-pink-700"}`}>
                {s.score}/{s.total}
              </span>
              <span className="text-xs text-dim">{new Date(s.at).toLocaleDateString("he-IL")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
  if (!reels.length)
    return (
      <>
      {progress}
      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-purple-300 p-8 text-center">
        <p className="text-4xl">🎉</p>
        <p className="font-bold text-paper">אין כאן עוד כלום. עשו מיני מבחן על רילס, ועל כל טעות נכין לכם כאן רילס לתיקון.</p>
        <Link href="/" className="font-extrabold text-mint underline">
          לרילסים
        </Link>
      </div>
      </>
    );
  return (
    <>
    {progress}
    <ul className="flex flex-col gap-3">
      {reels.map((r) => (
        <li key={r.id}>
          <Link
            href={`/reel/${r.id}`}
            className="flex items-center gap-3 rounded-2xl border-2 border-purple-200 bg-white p-4 font-extrabold text-paper shadow-sm transition hover:border-pink-400"
          >
            <span className="text-2xl">🛠️</span>
            <bdi className="flex-1">{r.title}</bdi>
            <span className="text-mint">▶</span>
          </Link>
        </li>
      ))}
    </ul>
    </>
  );
}
