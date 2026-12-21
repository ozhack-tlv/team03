"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { stripEmoji, type Scene } from "@/lib/reel";
import type { PartAudio } from "@/lib/tts";
import BackgroundVideo from "./BackgroundVideo";

// Vertical (9:16) reel: a runner-game background, one big word at a time
// (synced to the voice), progress bars, tap zones, voice and background pickers.

// State of the ElevenLabs narration of one reel part
export type AudioState = { status: "loading" } | { status: "failed"; reason?: string } | ({ status: "ready" } & PartAudio);

// Caption colors (pink / purple / white), by scene number. Old reels are recolored too.
const CAPTION_COLORS = ["#ff5fb2", "#c084fc", "#ffffff", "#f472b6", "#a855f7", "#fbcfe8"];

export const VOICE_STYLES = [
  { name: "רגיל", pitch: 1, rate: 1.05 },
  { name: "טיקטוק 📱", pitch: 1.35, rate: 1.3 },
  { name: "צפצפן 🐿️", pitch: 2, rate: 1.25 },
  { name: "עמוק 👹", pitch: 0.3, rate: 0.9 },
  { name: "מהיר ⚡", pitch: 1.1, rate: 1.5 },
  { name: "לחישה 🤫", pitch: 0.8, rate: 0.8 },
];

// Natural-sounding system voices (e.g. Microsoft "Natural" in Edge, Google voices in Chrome) first.
export const isNatural = (v: SpeechSynthesisVoice) => /natural|online|neural|google/i.test(v.name);
export const score = (v: SpeechSynthesisVoice) => (v.lang.startsWith("he") ? 100 : 0) + (isNatural(v) ? 20 : 0);

export default function ReelPlayer({
  title,
  scenes,
  active,
  unlocked,
  bg,
  voiceOn,
  styleIdx,
  voice,
  elevenMode,
  audio,
  systemIssue,
  onFinished,
}: {
  title: string;
  scenes: Scene[];
  active: boolean;
  unlocked: boolean; // the user has touched the page, so the browser allows sound
  bg: string;
  voiceOn: boolean;
  styleIdx: number;
  voice?: SpeechSynthesisVoice;
  elevenMode: boolean; // narrate with ElevenLabs (otherwise the browser voice)
  audio?: AudioState;
  systemIssue: string | null; // why the browser voice may be silent
  onFinished: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  // Holding the top-right corner plays the reel at double speed (like TikTok); letting go returns to normal.
  const [fast, setFast] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heldLong = useRef(false);
  const wordIdxRef = useRef(0);
  const resume = useRef({ index: -1, fast: false });
  const [paused, setPaused] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const finished = useRef(onFinished);
  finished.current = onFinished;

  const audioEl = useRef<HTMLAudioElement | null>(null);

  const scene = scenes[index];
  const playing = active && unlocked && !paused;

  // Who narrates: ElevenLabs audio, the browser voice, nobody (silent), or we are still waiting for the audio.
  const mode: "eleven" | "system" | "silent" | "wait" = !voiceOn
    ? "silent"
    : !elevenMode || audio?.status === "failed"
      ? "system"
      : audio?.status === "ready"
        ? "eleven"
        : "wait";
  const ready = audio?.status === "ready" ? audio : null;

  // The words shown on screen: from the ElevenLabs timings when available, else split from the text.
  const spoken = useMemo(() => stripEmoji(scene.text), [scene.text]); // text without emojis
  const timedWords = mode === "eleven" ? ready?.scenes[index]?.words : undefined;
  const words = useMemo(
    () => (timedWords ? timedWords.map((x) => x.w) : spoken.split(/\s+/).filter(Boolean)),
    [timedWords, spoken],
  );

  // When the reel scrolls out of view it rewinds, so it starts from the beginning next time.
  useEffect(() => {
    if (!active) {
      setFast(false);
      setIndex(0);
      setPaused(false);
      if (audioEl.current) audioEl.current.currentTime = 0;
    }
  }, [active]);

  useEffect(() => {
    const clear = () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    clear();
    if (!playing || mode === "eleven" || mode === "wait") return;
    // Changing the speed in the middle of a scene continues from the current word instead of restarting it.
    const from = resume.current.index === index && resume.current.fast !== fast ? wordIdxRef.current : 0;
    resume.current = { index, fast };
    setWordIdx(from);
    let cancelled = false;

    const style = VOICE_STYLES[styleIdx];
    const goNext = () => {
      if (index < scenes.length - 1) setIndex(index + 1);
      else finished.current();
    };
    const later = (fn: () => void, ms: number) => {
      if (!cancelled) timers.current.push(setTimeout(fn, ms));
    };

    // Fallback word timing (no voice, or the voice sends no word events)
    let boundarySeen = false;
    const speed = fast ? 2 : 1;
    const msPerWord = 330 / (style.rate * speed);
    words.forEach((_, i) => {
      if (i > from) later(() => !boundarySeen && setWordIdx(i), (i - from) * msPerWord);
    });
    const textEnd = (words.length - from) * msPerWord + 700;

    if (mode === "system" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const startAt = (() => {
        let pos = 0;
        for (let k = 0; k < from; k++) pos = spoken.indexOf(words[k], pos) + words[k].length;
        return from ? spoken.indexOf(words[from], pos) : 0;
      })();
      const u = new SpeechSynthesisUtterance(spoken.slice(startAt));
      u.lang = "he-IL";
      u.pitch = style.pitch;
      u.rate = Math.min(style.rate * speed, 10);
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang;
      }
      const starts: number[] = [];
      let pos = 0;
      for (const w of words) {
        const at = spoken.indexOf(w, pos);
        starts.push(at);
        pos = at + w.length;
      }
      u.onboundary = (e) => {
        boundarySeen = true;
        let k = 0;
        while (k + 1 < starts.length && starts[k + 1] <= e.charIndex + startAt) k++;
        setWordIdx(k);
      };
      u.onend = () => later(goNext, 500 / speed);
      u.onerror = () => later(goNext, textEnd);
      // A short pause after cancel(): speaking right after cancel() is silently dropped by Chrome.
      later(() => window.speechSynthesis.speak(u), 250);
      later(goNext, textEnd + 9000); // safety net if the voice never finishes
    } else {
      later(goNext, textEnd);
    }
    return () => {
      cancelled = true; // cancel() fires onend/onerror: those must not skip to the next scene
      clear();
      window.speechSynthesis?.cancel();
    };
  }, [index, playing, mode, styleIdx, voice, spoken, words, scenes.length, fast]);

  // ElevenLabs narration: one audio file for the whole reel; scenes and words follow its timings.
  const audioB64 = ready?.audio_b64;
  useEffect(() => {
    if (mode !== "eleven" || !audioB64) return;
    const a = new Audio(`data:audio/mpeg;base64,${audioB64}`);
    a.onended = () => finished.current();
    audioEl.current = a;
    return () => {
      a.pause();
      audioEl.current = null;
    };
  }, [mode, audioB64]);

  useEffect(() => {
    const a = audioEl.current;
    if (mode !== "eleven" || !a || !ready) return;
    if (!playing) {
      a.pause();
      return;
    }
    void a.play().catch(() => {});
    let raf = 0;
    const tick = () => {
      const t = a.currentTime;
      let si = 0;
      while (si + 1 < ready.scenes.length && ready.scenes[si + 1].start <= t) si++;
      let wi = 0;
      const ws = ready.scenes[si].words;
      while (wi + 1 < ws.length && ws[wi + 1].t <= t) wi++;
      setIndex(si);
      setWordIdx(wi);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      a.pause();
    };
  }, [mode, playing, ready]);

  // Speed of the human voice follows the held corner without pausing or restarting it
  useEffect(() => {
    if (audioEl.current) audioEl.current.playbackRate = fast ? 2 : 1;
  }, [fast, mode, audioB64, playing]);

  // Jump to the previous / next scene of the reel (the first "back" restarts the current scene)
  const seek = (delta: number) => {
    const target = Math.max(0, Math.min(scenes.length - 1, index + delta));
    const a = audioEl.current;
    if (mode === "eleven" && a && ready) a.currentTime = ready.scenes[target]?.start ?? 0;
    resume.current = { index: -1, fast };
    setIndex(target);
    setWordIdx(0);
  };

  wordIdxRef.current = wordIdx;
  const word = words[Math.min(wordIdx, words.length - 1)] ?? "";

  return (
    <div className="relative aspect-[9/16] h-full max-w-full select-none overflow-hidden rounded-3xl border border-line bg-black">
      {active && bg && <BackgroundVideo file={bg} playing={playing} fast={fast} />}

      <p className="absolute inset-x-0 top-4 px-4 text-center text-sm font-bold text-white [text-shadow:0_2px_4px_#000]">
        {title}
      </p>

      <div className="absolute inset-x-0 top-[28%] flex flex-col items-center gap-3 px-4 text-center">
        <span className="text-6xl">{scene.emoji}</span>
        <p
          key={`${index}-${wordIdx}`}
          className="word-pop text-5xl font-black leading-tight text-white"
          style={{ WebkitTextStroke: "3px #000", paintOrder: "stroke fill", color: wordIdx % 2 ? "#fff" : CAPTION_COLORS[index % CAPTION_COLORS.length] }}
        >
          {word}
        </p>
      </div>

      {active && elevenMode && voiceOn && audio?.status === "failed" && (
        <p className="absolute inset-x-3 bottom-16 rounded bg-black/60 p-2 text-center text-xs font-bold text-white">
          ⚠️ הקול האנושי לא זמין כרגע{audio.reason === "no_key"
            ? " (חסר מפתח ElevenLabs בשרת)"
            : audio.reason === "bad_key"
              ? " (מפתח ElevenLabs לא תקין או נגמרו הקרדיטים, צריך לבקש מהמורה)"
              : ""}, משתמשים בקול המערכת
        </p>
      )}

      {active && mode === "system" && systemIssue && (
        <p className="absolute inset-x-3 bottom-24 rounded bg-black/60 p-2 text-center text-xs font-bold text-white">
          🔇 {systemIssue}, לכן אין קול. אפשר לנסות בדפדפן אחר (Chrome או Edge).
        </p>
      )}

      {active && mode === "wait" && (
        <p className="absolute inset-x-0 bottom-16 text-center text-sm font-bold text-white [text-shadow:0_2px_4px_#000]">
          ⏳ מכינים את הקול...
        </p>
      )}

      {/* Tap anywhere to pause / play, like TikTok */}
      <button
        aria-label={paused ? "המשך" : "עצירה"}
        onClick={() => setPaused((p) => !p)}
        className="absolute inset-0 flex items-center justify-center"
      >
        {paused && <span className="rounded-full bg-black/55 px-7 py-5 text-5xl text-white">▶</span>}
      </button>

      {/* Hold the top-right corner: 2x speed while the finger/mouse stays down */}
      {active && (
        <div
          aria-label="לחיצה ארוכה להאצה"
          className="absolute right-0 top-0 h-[30%] w-[40%] touch-pan-y"
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            heldLong.current = false;
            e.currentTarget.setPointerCapture(e.pointerId);
            holdTimer.current = setTimeout(() => {
              heldLong.current = true;
              setFast(true);
            }, 250);
          }}
          onPointerUp={() => {
            if (holdTimer.current) clearTimeout(holdTimer.current);
            setFast(false);
          }}
          onPointerCancel={() => {
            if (holdTimer.current) clearTimeout(holdTimer.current);
            setFast(false);
          }}
          onClick={() => {
            // a short tap here still pauses/plays; a long hold must not
            if (!heldLong.current) setPaused((p) => !p);
            heldLong.current = false;
          }}
        />
      )}
      {active && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-4">
          <button
            aria-label="אחורה"
            onClick={() => seek(-1)}
            className="rounded-full bg-black/55 px-4 py-2 text-lg font-bold text-white active:scale-95"
          >
            ⏪
          </button>
          <button
            aria-label="קדימה"
            onClick={() => seek(1)}
            disabled={index >= scenes.length - 1}
            className="rounded-full bg-black/55 px-4 py-2 text-lg font-bold text-white active:scale-95 disabled:opacity-40"
          >
            ⏩
          </button>
        </div>
      )}
      {fast && (
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-sm font-extrabold text-white">
          ⏩ x2
        </span>
      )}
    </div>
  );
}
