import { readdirSync } from "node:fs";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { TopBar } from "@/components/Brand";
import ReelFeed from "@/components/ReelFeed";
import { sql } from "@/lib/db";
import type { Part, Scene } from "@/lib/reel";

export default function ReelPage(props: PageProps<"/reel/[id]">) {
  return (
    <>
      <TopBar path="/reel" />
      <main className="flex flex-1 items-start justify-center px-4 py-3">
        <Suspense fallback={<p className="font-mono text-dim">טוען את הרילס...</p>}>
          <Reel params={props.params} />
        </Suspense>
      </main>
    </>
  );
}

async function Reel({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const rows = await sql`select title, scenes, parts, sources from reels where id = ${id}`;
  if (!rows.length) notFound();
  // Older reels have no "parts": show them as a single reel.
  const parts = (rows[0].parts as Part[] | null) ?? [{ title: rows[0].title as string, scenes: rows[0].scenes as Scene[] }];
  // Every video in public/backgrounds is a background to choose from.
  const backgrounds = readdirSync("public/backgrounds")
    .filter((f) => f.endsWith(".mp4"))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  const sources = (rows[0].sources as { title: string; url: string }[] | null) ?? [];
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <ReelFeed reelId={Number(id)} parts={parts} backgrounds={backgrounds} />
      <Link
        href={`/reel/${id}/quiz`}
        className="rounded-full bg-gradient-to-l from-pink-500 to-purple-600 px-6 py-3 text-center font-extrabold text-white shadow-lg transition active:scale-95"
      >
        רוצה לבדוק את עצמך? עשה מיני מבחן 🎯
      </Link>
      <Link href={`/reel/${id}/cards`} className="text-sm font-bold text-mint underline">
        🃏 כרטיסיות לחזרה
      </Link>
      {sources.length > 0 && (
        <p className="text-center text-xs text-dim">
          מקורות / לקריאה נוספת –{" "}
          {sources.map((s, i) => (
            <span key={s.url}>
              {i > 0 && ", "}
              <a href={s.url} target="_blank" rel="noreferrer" className="underline hover:text-mint">
                {s.title}
              </a>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
