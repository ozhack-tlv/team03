import "server-only";

// Finds study material about a topic on the Hebrew Wikipedia (free, no key needed).
// The article is shortened to a summary of its most important sentences.
// Wikipedia text is CC BY-SA: the reel page shows the source link.

export type Material = { text: string; title: string; url: string };

const API = "https://he.wikipedia.org/w/api.php";
const HEADERS = { "user-agent": "StudyReelsSchoolProject/1.0 (student hackathon project)" };
const SUMMARY_WORDS = 130; // one summary reel of about 45 seconds per topic

async function api(params: Record<string, string>) {
  const url = `${API}?${new URLSearchParams({ format: "json", ...params })}`;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(10_000) });
    if (res.status === 429 && attempt < 3) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1))); // Wikipedia asks us to slow down
      continue;
    }
    if (!res.ok) throw new Error(`wikipedia ${res.status}`);
    return res.json();
  }
}

function clean(extract: string): string {
  let text = extract
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && (l.length > 60 || /[.!?]$/.test(l))) // drop section headings
    .join(" ")
    .replace(/\[[^\]]*\]/g, "") // reference marks like [1]
    .replace(/\([^)]*[A-Za-zÀ-ɏ][^)]*\)/g, "") // parentheses with foreign-language names
    .replace(/\([^)]*["'׳״][^)]*\)/g, "") // parentheses with Hebrew calendar dates
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
  return text;
}

// Extractive summary: keeps the most informative sentences (the opening ones, ones with years,
// ones that mention the topic), in their original order, up to a word budget.
// Younger students get a shorter summary made of shorter sentences.
export const GRADES = ["ז", "ח", "ט", "י", "יא", "יב"] as const;
export function gradeSettings(grade: string | null | undefined) {
  if (grade === "ז" || grade === "ח") return { words: 85, maxChars: 150 };
  if (grade === "ט" || grade === "י") return { words: 115, maxChars: 190 };
  if (grade === "יא" || grade === "יב") return { words: 150, maxChars: 260 };
  return { words: SUMMARY_WORDS, maxChars: 220 };
}

function summarize(text: string, topic: string, maxWords = SUMMARY_WORDS, maxChars = 220): string {
  const sentences = (text.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? [text]).map((s) => s.trim());
  const topicWords = topic.split(/\s+/).filter((w) => w.length > 2);
  const scored = sentences.map((s, i) => ({
    s,
    i,
    words: s.split(/\s+/).length,
    score:
      (i < 3 ? 3 - i : 0) +
      (/\d{3,4}/.test(s) ? 1.5 : 0) +
      (topicWords.some((w) => s.includes(w)) ? 1 : 0) -
      (s.length > maxChars ? 6 : 0) -
      (s.length < 35 ? 3 : 0),
  }));
  const picked: typeof scored = [];
  let words = 0;
  for (const item of [...scored].sort((a, b) => b.score - a.score || a.i - b.i)) {
    if (picked.length && words + item.words > maxWords) continue;
    picked.push(item);
    words += item.words;
  }
  return picked
    .sort((a, b) => a.i - b.i)
    .map((x) => x.s)
    .join(" ");
}

// ---- Literary works ------------------------------------------------------------------------
// A novel, poem or play gets a study summary: what it is, the plot, the characters and the themes.

type Section = { name: string; level: number; text: string };
type Page = { title: string; url: string; lead: string; sections: Section[] };

function parseSections(extract: string): Section[] {
  const sections: Section[] = [{ name: "", level: 0, text: "" }];
  for (const line of extract.split("\n")) {
    const heading = line.match(/^\s*(=+)\s*(.+?)\s*=+\s*$/);
    if (heading) sections.push({ name: heading[2], level: heading[1].length, text: "" });
    else sections[sections.length - 1].text += line + "\n";
  }
  return sections;
}

// The text of a section, including its sub-sections
function sectionText(sections: Section[], match: RegExp): string {
  const i = sections.findIndex((s) => s.level > 0 && match.test(s.name));
  if (i < 0) return "";
  let text = sections[i].text;
  for (let j = i + 1; j < sections.length && sections[j].level > sections[i].level; j++) text += sections[j].text;
  return text.slice(0, 12_000);
}

const GENRE = /רומן|נובלה|סיפור קצר|קובץ סיפורים|ספר שירה|ספר שירים|פואמה|שיר|מחזה|מחזמר|ספר ילדים|אפוס|טרגדיה|קומדיה|סיפור|ספר/;
const WRITTEN = /מאת|שכתב|שכתבה|כתב|כתבה|הסופר|הסופרת|המשורר|המשוררת|המחזאי|פרי עטו/;
const isLiteraryWork = (lead: string) => GENRE.test(lead.slice(0, 300)) && WRITTEN.test(lead.slice(0, 300));

const PLOT = /עלילה|עלילת|תמצית|תקציר|סיפור המעשה|תוכן הספר|^הפואמה$|^הסיפור$/;
const CHARACTERS = /דמויות|גיבורי/;
const THEMES = /נושאים|מוטיבים|רעיונות|פרשנות|מסר|משמעות|סמלים/;

// A plot is told in order, so instead of the "most important" sentences we take sentences spread evenly
// from the beginning to the end of the plot.
function spread(text: string, maxWords: number): string {
  const sentences = (text.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? [text]).map((s) => s.trim()).filter((s) => s.length >= 35 && s.length <= 240);
  const avg = sentences.reduce((n, s) => n + s.split(/\s+/).length, 0) / Math.max(sentences.length, 1);
  const count = Math.max(2, Math.min(sentences.length, Math.round(maxWords / Math.max(avg, 1))));
  const picked = new Set<number>();
  for (let k = 0; k < count; k++) picked.add(Math.round((k * (sentences.length - 1)) / Math.max(count - 1, 1)));
  return [...picked].sort((a, b) => a - b).map((i) => sentences[i]).join(" ");
}

function literaryMaterial(page: Page, topic: string): string {
  const plot = sectionText(page.sections, PLOT);
  if (clean(plot).length < 200) return ""; // no plot section: treat it like any other article
  const parts = [summarize(clean(page.lead), topic, 38)];
  parts.push("מה קורה בעלילה? " + spread(clean(plot), 75));
  const characters = clean(sectionText(page.sections, CHARACTERS));
  if (characters.length > 150) parts.push("מי הדמויות? " + summarize(characters, topic, 35));
  const themes = clean(sectionText(page.sections, THEMES));
  if (themes.length > 150) parts.push("ועל מה זה בעצם? " + summarize(themes, topic, 40));
  return parts.join(" ");
}

async function fetchPage(title: string): Promise<Page | null> {
  const data = await api({
    action: "query",
    prop: "extracts|info",
    inprop: "url",
    explaintext: "1",
    exsectionformat: "wiki", // keeps the headings as "== name =="
    redirects: "1",
    titles: title,
  });
  const page = Object.values(data.query?.pages ?? {})[0] as { title: string; fullurl: string; extract?: string } | undefined;
  if (!page?.extract) return null;
  const sections = parseSections(page.extract);
  return { title: page.title, url: page.fullurl, lead: sections[0].text, sections };
}

// An article is only used when it is about the topic: most of the topic's words (without the Hebrew
// prefixes ה/ו/ב/ל/מ/ש/כ) must appear in the article's title or opening. Otherwise the search engine
// just found something loosely related, and we would show unrelated content.
const SKIP_WORDS = new Set(["של", "על", "את", "עם", "בין", "אל", "מן"]);
const stem = (w: string) => w.replace(/^[והבלמשכ]{1,2}(?=.{3,})/, "");
export function isAboutTopic(topic: string, title: string, extract: string): boolean {
  const words = topic.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !SKIP_WORDS.has(w));
  if (!words.length) return true;
  const haystack = `${title} ${extract.slice(0, 700)}`;
  const hits = words.filter((w) => haystack.includes(w) || haystack.includes(stem(w))).length;
  return hits / words.length >= 0.6;
}

// The topic is narrower than the article ("החוק הראשון של ניוטון" -> the article about all of Newton's laws):
// then use the section of the article whose heading carries the extra words, so the reel stays on topic.
async function focusedSection(title: string, topic: string, g: { words: number; maxChars: number }): Promise<string> {
  const words = topic.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !SKIP_WORDS.has(w));
  const distinct = words.filter((w) => !title.includes(w) && !title.includes(stem(w)));
  if (!distinct.length) return "";
  const page = await fetchPage(title).catch(() => null);
  if (!page) return "";
  const heading = new RegExp(distinct.map((w) => stem(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"));
  const text = clean(sectionText(page.sections, heading));
  return text.length >= 250 ? summarize(text, topic, g.words, g.maxChars) : "";
}

const titleWords = (title: string) => title.replace(/\(.*?\)/g, "").split(/\s+/).filter(Boolean);

export async function findMaterial(topic: string, grade?: string | null): Promise<Material | null> {
  const g = gradeSettings(grade);
  const found = await api({ action: "query", list: "search", srlimit: "4", srsearch: topic });
  const titles: string[] = (found.query?.search ?? []).map((r: { title: string }) => r.title);
  if (!titles.length) return null;

  // One request for the opening paragraph of every result (cheap), full articles only when needed.
  const data = await api({
    action: "query",
    prop: "extracts|info",
    inprop: "url",
    explaintext: "1",
    exintro: "1",
    exlimit: "4",
    redirects: "1",
    titles: titles.join("|"),
  });
  const byTitle = new Map<string, { title: string; fullurl: string; extract?: string }>(
    Object.values(data.query?.pages ?? {}).map((p) => [(p as { title: string }).title, p as { title: string; fullurl: string; extract?: string }]),
  );
  const leads = titles.map((t) => byTitle.get(t)).filter((p): p is NonNullable<typeof p> => !!p?.extract);

  // A literary work whose whole title is in the topic ("המשפט קפקא" -> the novel "המשפט") goes first.
  const words = new Set(topic.split(/\s+/).filter(Boolean));
  const work = leads.find((p) => isLiteraryWork(p.extract!) && titleWords(p.title).every((w) => words.has(w)));
  const ordered = work ? [work, ...leads.filter((p) => p !== work)] : leads;

  for (const candidate of ordered) {
    if (!isAboutTopic(topic, candidate.title, candidate.extract!)) continue;
    let text = "";
    if (isLiteraryWork(candidate.extract!)) {
      const page = await fetchPage(candidate.title).catch(() => null);
      if (page) text = literaryMaterial(page, topic);
    }
    if (!text) text = await focusedSection(candidate.title, topic, g);
    text ||= summarize(clean(candidate.extract!), topic, g.words, g.maxChars);
    if (text.length >= 250) return { text, title: candidate.title, url: candidate.fullurl };
  }
  return null;
}
