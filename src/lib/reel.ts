// Turns study material into reel scenes, grouped into parts (one scrolling "video" each).
// Simple rule-based version (no AI yet): split into sentences, group them into
// short scenes, then group scenes into parts. Later an AI model can replace this.

// Emojis are shown in the reel but must never be read aloud (or shown as words).
export function stripEmoji(text: string): string {
  return text
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u200D\u20E3]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export type Scene = { text: string; emoji: string; color: string };
export type Part = { title: string; scenes: Scene[]; bg?: string };
export type Topic = { title: string; material: string };
// "summary" = plain explanation, "town" = the "In this town..." story style
export type Style = "summary" | "town";

const COLORS = ["#ff5fb2", "#c084fc", "#ffffff", "#f472b6", "#a855f7", "#fbcfe8"];
const EMOJIS = ["🤯", "📚", "💡", "🔥", "🧠", "👀", "✨", "🎯"];
const MAX_SCENE_CHARS = 110;
// Each reel should last about 20-60 seconds (the voice speaks roughly 2.5-3 words per second).
const TARGET_WORDS = 100;
const MIN_WORDS = 50;
const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

function makeChunks(material: string): string[] {
  const sentences = material
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?։])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if (current && (current + " " + sentence).length > MAX_SCENE_CHARS) {
      chunks.push(current);
      current = sentence;
    } else {
      current = current ? current + " " + sentence : sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function toScenes(texts: string[], offset: number): Scene[] {
  return texts.map((text, i) => ({
    text,
    emoji: EMOJIS[(i + offset) % EMOJIS.length],
    color: COLORS[(i + offset) % COLORS.length],
  }));
}

// "In this town..." style: a story frame around the same sentences, with story connectors.
const TOWN_MIDDLE = ["", "וזה לא הכול: ", "", "וחשוב לזכור: "];

// One topic -> one or more parts (long material becomes several reels to scroll through).
export function makeParts(topic: Topic, style: Style = "summary"): Part[] {
  const chunks = makeChunks(topic.material);
  const groups: string[][] = [];
  let current: string[] = [];
  let words = 0;
  for (const chunk of chunks) {
    const n = wordCount(chunk);
    if (current.length && words >= MIN_WORDS && words + n > TARGET_WORDS) {
      groups.push(current);
      current = [];
      words = 0;
    }
    current.push(chunk);
    words += n;
  }
  if (current.length) {
    // a tiny last reel is merged into the previous one
    if (groups.length && words < MIN_WORDS) groups[groups.length - 1].push(...current);
    else groups.push(current);
  }
  if (!groups.length) groups.push([topic.material]);

  const town = style === "town";
  let sentenceNo = 0; // keeps the story connectors going across the parts of a topic
  const townPrefix = (i: number) =>
    i === 0 ? "קודם כול: " : i === chunks.length - 1 ? "ובסוף: " : TOWN_MIDDLE[(i - 1) % TOWN_MIDDLE.length];
  return groups.map((group, g) => {
    const texts = group.map((t) => (town ? townPrefix(sentenceNo++) + t : t));
    if (g === 0) {
      texts.unshift(
        town
          ? `בעיירה הזאת, לכולם אין מושג על ${topic.title}, ורק לי יש. בואו אסביר.`
          : `רגע, לפני שאתם גוללים הלאה... 👀 ${topic.title}`,
      );
    }
    if (g === groups.length - 1) {
      texts.push(
        town
          ? `ועכשיו בעיירה הזאת כולם כבר יודעים על ${topic.title}, בזכותי. תספרו להם גם אתם! 🏘️`
          : `זה הכול על "${topic.title}"! נסו להסביר את זה לחבר, ככה זוכרים באמת 🧠`,
      );
    }
    const scenes = toScenes(texts, g * 3);
    if (g === 0) scenes[0].emoji = town ? "🏘️" : "👀";
    if (g === groups.length - 1) scenes[scenes.length - 1].emoji = town ? "🏘️" : "🎯";
    return {
      title: groups.length > 1 ? `${topic.title} · ${g + 1}/${groups.length}` : topic.title,
      scenes,
    };
  });
}

// A short "let's fix it" reel about one mistake from the mini quiz: the sentence it came from,
// with the sentences around it for context.
export function makeFixPart(label: string, sentences: string[], answer: string): Part {
  const texts = [
    `טעית ב-${label}? לא נורא, בוא נתקן את זה 💪`,
    ...sentences,
    `זכרו: ${answer}. עכשיו אתם יודעים! 🎯`,
  ];
  const scenes = toScenes(texts, 1);
  scenes[0].emoji = "🛠️";
  scenes[scenes.length - 1].emoji = "🎯";
  return { title: `טעית ב"${label}"... בוא נתקן את זה`, scenes };
}
