"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { sql } from "@/lib/db";
import { makeParts, type Style } from "@/lib/reel";
import { getPartAudio } from "@/lib/tts";
import { DEFAULT_VOICE } from "@/lib/voices";
import { findLesson, lessonText } from "@/lib/lessons";
import { SUBJECTS } from "@/lib/subjects";
import { findMaterial, GRADES } from "@/lib/wiki";

// On an error the server sends back what the student wrote, so the form can show it again
// (React clears a form after every submit) and they can just try again.
export type FormValues = {
  titles: string[];
  materials: string[];
  style: Style;
  subject: string;
  units: string;
  grade: string;
};
export type CreateState = { error: string; values: FormValues; nonce: number } | null;

const MIN_PASTED_WORDS = 15; // shorter than this is not enough material to build reels from

// Server action: takes topics (with or without the students' own material), looks up material
// for the topics that have none, and turns everything into a scrolling feed of reels.
export async function createReel(_prev: CreateState, formData: FormData): Promise<CreateState> {
  const style: Style = formData.get("style") === "town" ? "town" : "summary";
  const subject = SUBJECTS.find((x) => x === formData.get("subject")) ?? null;
  const unitsRaw = Number(formData.get("units"));
  const units = [3, 4, 5].includes(unitsRaw) ? unitsRaw : null;
  const g = String(formData.get("grade") ?? "");
  const grade = (GRADES as readonly string[]).includes(g) ? g : null;
  const titles = formData.getAll("title").map(String);
  const materials = formData.getAll("material").map(String);
  const values: FormValues = {
    titles,
    materials,
    style,
    subject: subject ?? "",
    units: units ? String(units) : "",
    grade: grade ?? "",
  };
  const fail = (error: string): CreateState => ({ error, values, nonce: Date.now() });
  const topics = titles
    .map((t, i) => ({ title: t.trim().slice(0, 80), material: (materials[i] ?? "").trim().slice(0, 6000) }))
    .filter((t) => t.title)
    .slice(0, 6);
  if (!topics.length) return fail("כתבו לפחות נושא אחד");
  for (const t of topics) {
    if (t.material && t.material.split(/\s+/).length < MIN_PASTED_WORDS) {
      return fail(`החומר שהדבקתן על "${t.title}" קצר מדי (פחות מ-${MIN_PASTED_WORDS} מילים). הדביקו עוד, או מחקו אותו ונחפש בעצמנו.`);
    }
  }

  const sources: { title: string; url: string }[] = [];
  const ready: { title: string; material: string }[] = [];
  // Ready-made lessons (grammar rules, checked against reliable sources) come before the encyclopedia search.
  const lessons = topics.map((t) => (t.material ? null : findLesson(t.title, subject)));
  const lookupFailed: boolean[] = [];
  const lookups = await Promise.all(
    topics.map((t, i) =>
      t.material || lessons[i]
        ? null
        : findMaterial(t.title, grade).catch(() => {
            lookupFailed[i] = true; // the encyclopedia did not answer (busy), different from "no article"
            return null;
          }),
    ),
  );
  for (let i = 0; i < topics.length; i++) {
    const t = topics[i];
    if (t.material) {
      ready.push({ title: t.title, material: t.material });
    } else if (lessons[i]) {
      ready.push({ title: t.title, material: lessonText(lessons[i]!, units) });
      sources.push(lessons[i]!.source);
    } else if (lookups[i]) {
      ready.push({ title: t.title, material: lookups[i]!.text });
      sources.push({ title: lookups[i]!.title, url: lookups[i]!.url });
    } else {
      return fail(
        lookupFailed[i]
          ? `אתר המקורות עמוס כרגע ולא הצלחנו להביא חומר על "${t.title}". מה שכתבתן נשמר, נסו שוב עוד רגע.`
          : `לא מצאנו חומר מתאים על "${t.title}". מה שכתבתן נשמר: נסו ניסוח אחר, או הדביקו חומר בעצמכן.`,
      );
    }
  }

  const parts = ready.flatMap((t) => makeParts(t, style));
  const title = ready.length > 1 ? `${ready[0].title} ועוד ${ready.length - 1}` : ready[0].title;
  const source = ready.map((t) => `${t.title}\n${t.material}`).join("\n\n");
  const scenes = parts.flatMap((p) => p.scenes);

  const rows = await sql`
    insert into reels (title, source_text, scenes, parts, sources)
    values (${title}, ${source.slice(0, 6000)}, ${JSON.stringify(scenes)}::jsonb, ${JSON.stringify(parts)}::jsonb,
            ${JSON.stringify(sources)}::jsonb)
    returning id`;
  revalidatePath("/");

  // Prepare the narration in the background, so the reels are ready when the students open them.
  const reelId = Number(rows[0].id);
  after(async () => {
    for (let i = 0; i < parts.length; i++) {
      await getPartAudio(reelId, i, DEFAULT_VOICE).catch(() => {});
    }
  });
  redirect(`/reel/${reelId}`);
}
