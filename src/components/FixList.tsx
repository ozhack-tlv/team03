"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listFixReels, type FixReel } from "@/app/reel/[id]/quiz/actions";

export default function FixList() {
  const [reels, setReels] = useState<FixReel[] | null>(null);

  useEffect(() => {
    let ids: number[] = [];
    try {
      ids = JSON.parse(localStorage.getItem("fixReels") ?? "[]");
    } catch {}
    listFixReels(ids).then(setReels, () => setReels([]));
  }, []);

  if (!reels) return <p className="text-dim">טוען...</p>;
  if (!reels.length)
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-purple-300 p-8 text-center">
        <p className="text-4xl">🎉</p>
        <p className="font-bold text-paper">אין כאן עוד כלום. עשו מיני מבחן על רילס, ועל כל טעות נכין לכם כאן רילס לתיקון.</p>
        <Link href="/" className="font-extrabold text-mint underline">
          לרילסים
        </Link>
      </div>
    );
  return (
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
  );
}
