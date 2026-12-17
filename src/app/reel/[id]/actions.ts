"use server";

import { sql } from "@/lib/db";
import type { Part, Scene } from "@/lib/reel";

// Saves the background chosen for each reel of the feed.
export async function saveBackgrounds(reelId: number, backgrounds: string[]) {
  const rows = await sql`select title, scenes, parts from reels where id = ${reelId}`;
  if (!rows.length) return;
  const parts = (rows[0].parts as Part[] | null) ?? [{ title: rows[0].title as string, scenes: rows[0].scenes as Scene[] }];
  const updated = parts.map((part, i) => {
    const file = backgrounds[i];
    return /^video\d+\.mp4$/.test(file ?? "") ? { ...part, bg: file } : part;
  });
  await sql`update reels set parts = ${JSON.stringify(updated)}::jsonb where id = ${reelId}`;
}
