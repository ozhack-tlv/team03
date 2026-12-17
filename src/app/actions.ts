"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { sql } from "@/lib/db";
import { makeParts, type Topic } from "@/lib/reel";
import { getPartAudio } from "@/lib/tts";
import { DEFAULT_VOICE } from "@/lib/voices";

// Server action: turns the pasted topics into a scrolling feed of reels and opens it.
export async function createReel(formData: FormData) {
  const titles = formData.getAll("title").map(String);
  const materials = formData.getAll("material").map(String);
  const topics: Topic[] = titles
    .map((t, i) => ({ title: t.trim().slice(0, 80), material: (materials[i] ?? "").trim().slice(0, 6000) }))
    .filter((t) => t.title && t.material)
    .slice(0, 6);
  if (!topics.length) return;

  const parts = topics.flatMap(makeParts);
  const title = topics.length > 1 ? `${topics[0].title} ועוד ${topics.length - 1}` : topics[0].title;
  const source = topics.map((t) => `${t.title}\n${t.material}`).join("\n\n");
  const scenes = parts.flatMap((p) => p.scenes);

  const rows = await sql`
    insert into reels (title, source_text, scenes, parts)
    values (${title}, ${source.slice(0, 6000)}, ${JSON.stringify(scenes)}::jsonb, ${JSON.stringify(parts)}::jsonb)
    returning id`;
  revalidatePath("/");

  // Prepare the narration in the background, so the reels are ready when the students open them.
  const reelId = Number(rows[0].id);
  after(async () => {
    for (let i = 0; i < parts.length; i++) {
      await getPartAudio(reelId, i, DEFAULT_VOICE).catch(() => {});
    }
  });
  redirect(`/reel/${rows[0].id}`);
}
