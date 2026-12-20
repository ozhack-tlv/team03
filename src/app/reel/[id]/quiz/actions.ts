"use server";

import { after } from "next/server";
import { sql } from "@/lib/db";
import { makeQuiz, reelSentences } from "@/lib/quiz";
import { makeFixPart, type Part, type Scene } from "@/lib/reel";
import { getPartAudio } from "@/lib/tts";
import { DEFAULT_VOICE } from "@/lib/voices";

export type FixReel = { id: number; title: string };

// For every question the student got wrong, make (once) a short reel that explains that exact point.
export async function makeFixReels(reelId: number, wrongIds: number[]): Promise<FixReel[]> {
  const rows = await sql`select title, scenes, parts, sources from reels where id = ${reelId}`;
  if (!rows.length) return [];
  const parts = (rows[0].parts as Part[] | null) ?? [{ title: rows[0].title as string, scenes: rows[0].scenes as Scene[] }];
  const quiz = makeQuiz(parts, reelId);
  const sentences = reelSentences(parts);
  const out: FixReel[] = [];
  for (const qid of [...new Set(wrongIds)].slice(0, 5)) {
    const q = quiz.find((x) => x.id === qid);
    if (!q) continue;
    const fixKey = `${reelId}:${q.sentenceIdx}`;
    const existing = await sql`select id, title from reels where fix_key = ${fixKey} limit 1`;
    if (existing.length) {
      out.push({ id: Number(existing[0].id), title: existing[0].title as string });
      continue;
    }
    const context = sentences.slice(Math.max(0, q.sentenceIdx - 1), q.sentenceIdx + 2);
    const part = makeFixPart(/^\d+$/.test(q.answer) ? `המספר ${q.answer}` : q.answer, context, sentences[q.sentenceIdx]);
    const inserted = await sql`
      insert into reels (title, source_text, scenes, parts, sources, fix_key)
      values (${part.title}, ${context.join(" ")}, ${JSON.stringify(part.scenes)}::jsonb,
              ${JSON.stringify([part])}::jsonb, ${JSON.stringify(rows[0].sources ?? [])}::jsonb, ${fixKey})
      returning id`;
    const id = Number(inserted[0].id);
    after(async () => {
      await getPartAudio(id, 0, DEFAULT_VOICE).catch(() => {});
    });
    out.push({ id, title: part.title });
  }
  return out;
}

// The "my fix reels" page remembers the ids in the browser (there is no login) and asks for their titles here.
export async function listFixReels(ids: number[]): Promise<FixReel[]> {
  const clean = ids.filter((n) => Number.isInteger(n)).slice(0, 100);
  if (!clean.length) return [];
  const rows = await sql`select id, title from reels where fix_key is not null and id = any(${clean}::int[]) order by id desc`;
  return rows.map((r) => ({ id: Number(r.id), title: r.title as string }));
}
