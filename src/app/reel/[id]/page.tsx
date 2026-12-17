import { readdirSync } from "node:fs";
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
  const rows = await sql`select title, scenes, parts from reels where id = ${id}`;
  if (!rows.length) notFound();
  // Older reels have no "parts": show them as a single reel.
  const parts = (rows[0].parts as Part[] | null) ?? [{ title: rows[0].title as string, scenes: rows[0].scenes as Scene[] }];
  // Every video in public/backgrounds is a background to choose from.
  const backgrounds = readdirSync("public/backgrounds")
    .filter((f) => f.endsWith(".mp4"))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  return <ReelFeed reelId={Number(id)} parts={parts} backgrounds={backgrounds} />;
}
