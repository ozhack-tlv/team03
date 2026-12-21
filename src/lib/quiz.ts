// Builds a 5-question multiple choice mini quiz from the material of a reel.
// Rule-based (no AI): each question is a sentence from the reel with one key word or number
// blanked out; the wrong options are other words/numbers from the same material.
// The same reel always gives the same quiz (seeded), so the server can rebuild it later.
import { stripEmoji, type Part } from "@/lib/reel";

export type Level = "easy" | "medium" | "hard";
export type Question = {
  id: number;
  level: Level;
  prompt: string; // the sentence with ____ instead of the answer
  options: string[]; // 4 options
  correct: number; // index in options
  explanation: string; // one line
  sentenceIdx: number; // which sentence of the reel this came from (for the fix reel)
  answer: string;
};

const STOP = new Set(
  `של את על הוא היא הם הן זה זו זאת אבל כי אם גם או כל לא כן עם אל מן מה מי אשר היה היתה הייתה היו יש אין כך כמו בין עד אחרי לפני תחת יותר פחות מאוד רק כבר עוד אותו אותה אותם שלו שלה שלהם בו בה להם לו לה אנחנו אתם אתן אני אתה הזה הזאת האלה ואז כאשר בגלל לאחר במהלך למרות בעוד וגם שבו שבה אלא כדי כלומר למשל לדוגמה אפשר צריך נקרא נקראת היות מכיוון ובכך באמצעות כאשר שבהם שבהן אליו אליה עליו עליה ממנו ממנה אותו לכן אולם אחד אחת שני שתי הרבה`.split(
    /\s+/,
  ),
);
const WORD = /[\u0590-\u05FF]+(?:["'״׳][\u0590-\u05FF]+)*|[A-Za-z]+(?:'[A-Za-z]+)?|\d+/g;

function rng(seed: number) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle<T>(arr: T[], r: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const HOOK_OUTRO = /^(רגע, לפני שאתם גוללים|בעיירה הזאת, לכולם|זה הכול על|ועכשיו בעיירה הזאת)/;
const TOWN_PREFIX = /^(קודם כול|וזה לא הכול|וחשוב לזכור|ובסוף): /;

// The plain sentences of a reel, without the intro/outro lines the site adds.
export function reelSentences(parts: Part[]): string[] {
  return parts
    .flatMap((p) => p.scenes.map((s) => stripEmoji(s.text)))
    .filter((t) => !HOOK_OUTRO.test(t))
    .map((t) => t.replace(TOWN_PREFIX, ""))
    .filter((t) => (t.match(WORD) ?? []).length >= 7);
}

const isNum = (t: string) => /^\d+$/.test(t);
const isKeyword = (t: string) => (isNum(t) ? t.length >= 2 : t.length >= 4 && !STOP.has(t));
const wordRe = (tok: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "gu");

type Cand = { si: number; tok: string; freq: number; score: number };

export function makeQuiz(parts: Part[], seed: number): Question[] {
  const sentences = reelSentences(parts);
  if (!sentences.length) return [];
  const r = rng(seed);

  const tokens = sentences.map((s) => s.match(WORD) ?? []);
  const freq = new Map<string, number>();
  for (const ts of tokens) for (const t of ts) freq.set(t, (freq.get(t) ?? 0) + 1);

  // For every sentence: a "key" candidate (a frequent concept = easier) and a "rare" one (harder).
  const key: Cand[] = [];
  const rare: Cand[] = [];
  const numbers: Cand[] = [];
  tokens.forEach((ts, si) => {
    const sentence = sentences[si];
    // skip numbers like the 16 in "לואי ה-16" (a name, not a fact) and years/numbers inside parentheses
    const uniq = [...new Set(ts.filter((t) => isKeyword(t) && !(isNum(t) && new RegExp(`[-־]${t}`).test(sentence))))];
    if (!uniq.length) return;
    const len = ts.length;
    const mk = (tok: string): Cand => {
      const f = freq.get(tok) ?? 1;
      return { si, tok, freq: f, score: len + (f === 1 ? 6 : 0) - 3 * Math.min(f, 3) + (isNum(tok) ? 4 : 0) };
    };
    const byFreq = [...uniq].sort((a, b) => (freq.get(b) ?? 0) - (freq.get(a) ?? 0) || b.length - a.length);
    key.push(mk(byFreq[0]));
    const singles = uniq.filter((t) => (freq.get(t) ?? 0) === 1 && !isNum(t)).sort((a, b) => b.length - a.length);
    if (singles.length) rare.push(mk(singles[0]));
    const nums = uniq.filter(isNum);
    if (nums.length) numbers.push(mk(nums[0]));
  });

  // Choose 2 easy, 2 medium, 1 hard from different sentences.
  const used = new Set<number>();
  const take = (pool: Cand[], n: number, from: "low" | "mid" | "high"): Cand[] => {
    const avail = pool.filter((c) => !used.has(c.si)).sort((a, b) => a.score - b.score);
    if (!avail.length) return [];
    const third = Math.max(1, Math.floor(avail.length / 3));
    const slice = from === "low" ? avail.slice(0, third + 1) : from === "high" ? avail.slice(-third - 1) : avail.slice(third, avail.length - third + 1);
    const picked = shuffle(slice.length >= n ? slice : avail, r).slice(0, n);
    picked.forEach((c) => used.add(c.si));
    return picked;
  };
  const hard = take(rare.length ? rare : key, 1, "high");
  const easy = take(key, 2, "low");
  const medPool = numbers.length >= 2 ? [...numbers, ...key] : key;
  const medium = take(medPool, 2, "mid");
  const plan: { c: Cand; level: Level }[] = [
    ...easy.map((c) => ({ c, level: "easy" as Level })),
    ...medium.map((c) => ({ c, level: "medium" as Level })),
    ...hard.map((c) => ({ c, level: "hard" as Level })),
  ];

  const hebrewPool = [...freq.keys()].filter((t) => isKeyword(t) && !isNum(t));
  const numPool = [...freq.keys()].filter(isNum);

  const questions: Question[] = [];
  for (const { c, level } of plan) {
    const sentence = sentences[c.si];
    const sentenceToks = new Set(tokens[c.si]);
    let distractors: string[];
    if (isNum(c.tok)) {
      const n = Number(c.tok);
      const near = [n + 1, n - 1, n + 10, n - 10, n + 100, n * 2, Math.round(n / 2)].filter((x) => x > 0 && String(x) !== c.tok);
      const others = numPool.filter((t) => t !== c.tok);
      distractors = shuffle([...new Set([...shuffle(others, r).slice(0, 2), ...shuffle(near.map(String), r)])], r).slice(0, 3);
    } else {
      const english = /^[A-Za-z]/.test(c.tok);
      const fits = hebrewPool.filter(
        (t) => t !== c.tok && !sentenceToks.has(t) && /^[A-Za-z]/.test(t) === english,
      );
      // look-alikes first: same first letter and a similar length, so the answer is not obvious
      const ranked = shuffle(fits, r).sort(
        (a, b) =>
          (a[0] === c.tok[0] ? 0 : 1) + Math.abs(a.length - c.tok.length) / 4 -
          ((b[0] === c.tok[0] ? 0 : 1) + Math.abs(b.length - c.tok.length) / 4),
      );
      distractors = ranked.slice(0, level === "hard" ? 3 : 8);
      distractors = (level === "easy" ? shuffle(distractors, r) : distractors).slice(0, 3);
    }
    if (distractors.length < 3) continue;
    const options = shuffle([c.tok, ...distractors], r);
    questions.push({
      id: 0,
      level,
      prompt: sentence.replace(wordRe(c.tok), "_____"),
      options,
      correct: options.indexOf(c.tok),
      explanation: `התשובה: ${c.tok}. המשפט המלא: ${sentence}`,
      sentenceIdx: c.si,
      answer: c.tok,
    });
  }
  const order: Level[] = ["easy", "medium", "hard"];
  questions.sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));
  return questions.map((q, i) => ({ ...q, id: i }));
}

// ---- Flashcards ----------------------------------------------------------------------------
// One card per important sentence: the sentence with its key word hidden (front) and the answer (back).
export type Card = { id: number; front: string; answer: string; sentence: string };

export function makeCards(parts: Part[], max = 12): Card[] {
  const sentences = reelSentences(parts);
  const tokens = sentences.map((s) => s.match(WORD) ?? []);
  const freq = new Map<string, number>();
  for (const ts of tokens) for (const t of ts) freq.set(t, (freq.get(t) ?? 0) + 1);
  const cards: Card[] = [];
  sentences.forEach((sentence, si) => {
    const ok = [...new Set(tokens[si].filter((t) => isKeyword(t) && !(isNum(t) && new RegExp(`[-־]${t}`).test(sentence))))];
    if (!ok.length) return;
    const best = ok.sort((a, b) => (freq.get(b) ?? 0) - (freq.get(a) ?? 0) || b.length - a.length)[0];
    cards.push({ id: 0, front: sentence.replace(wordRe(best), "_____"), answer: best, sentence });
  });
  // keep at most `max`, spread evenly over the reel
  const step = cards.length > max ? cards.length / max : 1;
  const picked: Card[] = [];
  for (let k = 0; k < Math.min(max, cards.length); k++) picked.push(cards[Math.floor(k * step)]);
  return picked.map((c, i) => ({ ...c, id: i }));
}
