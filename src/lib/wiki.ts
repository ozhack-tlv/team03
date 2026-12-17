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
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`wikipedia ${res.status}`);
  return res.json();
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
function summarize(text: string, topic: string, maxWords = SUMMARY_WORDS): string {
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
      (s.length > 220 ? 3 : 0) -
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

export async function findMaterial(topic: string): Promise<Material | null> {
  const found = await api({ action: "query", list: "search", srlimit: "3", srsearch: topic });
  const titles: string[] = (found.query?.search ?? []).map((r: { title: string }) => r.title);
  for (const title of titles) {
    const data = await api({
      action: "query",
      prop: "extracts|info",
      inprop: "url",
      explaintext: "1",
      exintro: "1", // only the opening summary of the article
      exsectionformat: "plain",
      redirects: "1",
      titles: title,
    });
    const page = Object.values(data.query?.pages ?? {})[0] as { title: string; fullurl: string; extract?: string } | undefined;
    const text = page?.extract ? summarize(clean(page.extract), topic) : "";
    if (text.length >= 250) return { text, title: page!.title, url: page!.fullurl };
  }
  return null;
}
