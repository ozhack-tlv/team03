import "server-only";
import { sql } from "@/lib/db";
import type { Part } from "@/lib/reel";
import { isElevenVoice } from "@/lib/voices";

// Narration of one reel part with ElevenLabs (human-sounding voice).
// The audio is generated once, with word timings, and cached in the database.

export type TtsScene = { start: number; end: number; words: { w: string; t: number }[] };
export type PartAudio = { audio_b64: string; scenes: TtsScene[] };

type Alignment = {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
};

const inFlight = new Map<string, Promise<PartAudio>>();

// Emojis are shown on screen but must not be read aloud.
const speakable = (text: string) =>
  text
    .replace(/[\p{Extended_Pictographic}‍️]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

export async function getPartAudio(reelId: number, partIdx: number, voice: string): Promise<PartAudio> {
  if (!isElevenVoice(voice)) throw new Error("unknown voice");
  const cached = await sql`
    select audio_b64, scenes from tts_audio where reel_id = ${reelId} and part = ${partIdx} and voice = ${voice}`;
  if (cached.length) return cached[0] as PartAudio;

  const key = `${reelId}:${partIdx}:${voice}`;
  let job = inFlight.get(key);
  if (!job) {
    job = generate(reelId, partIdx, voice).finally(() => inFlight.delete(key));
    inFlight.set(key, job);
  }
  return job;
}

async function generate(reelId: number, partIdx: number, voice: string): Promise<PartAudio> {
  const apiKey = process.env.ELEVEN_TOKEN;
  if (!apiKey) throw new Error("ELEVEN_TOKEN is not set");

  const rows = await sql`select parts from reels where id = ${reelId}`;
  const part = (rows[0]?.parts as Part[] | null)?.[partIdx];
  if (!part) throw new Error("part not found");

  const sceneTexts = part.scenes.map((s) => speakable(s.text));
  const text = sceneTexts.join(" ");

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_64`,
    {
      method: "POST",
      headers: { "xi-api-key": apiKey, "content-type": "application/json" },
      body: JSON.stringify({ text, model_id: "eleven_v3", language_code: "he" }),
    },
  );
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}`);
  const data = (await res.json()) as { audio_base64: string; alignment: Alignment };

  // Characters -> words with start times
  const a = data.alignment;
  const words: { w: string; start: number; end: number }[] = [];
  let cur = "";
  let start = 0;
  let end = 0;
  a.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (cur) words.push({ w: cur, start, end });
      cur = "";
    } else {
      if (!cur) start = a.character_start_times_seconds[i];
      cur += ch;
      end = a.character_end_times_seconds[i];
    }
  });
  if (cur) words.push({ w: cur, start, end });

  // Words -> scenes (each scene owns as many words as its text has)
  const total = a.character_end_times_seconds.at(-1) ?? end;
  let cursor = 0;
  const scenes: TtsScene[] = sceneTexts.map((t, i) => {
    const n = t.split(/\s+/).filter(Boolean).length;
    const slice = words.slice(cursor, cursor + n);
    cursor += n;
    return {
      start: i === 0 ? 0 : (slice[0]?.start ?? total),
      end: total,
      words: slice.map((x) => ({ w: x.w, t: x.start })),
    };
  });
  scenes.forEach((s, i) => (s.end = scenes[i + 1]?.start ?? total + 0.4));

  const result: PartAudio = { audio_b64: data.audio_base64, scenes };
  await sql`
    insert into tts_audio (reel_id, part, voice, audio_b64, scenes)
    values (${reelId}, ${partIdx}, ${voice}, ${result.audio_b64}, ${JSON.stringify(result.scenes)}::jsonb)
    on conflict do nothing`;
  return result;
}
