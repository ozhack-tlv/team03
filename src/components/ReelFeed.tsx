"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ReelPlayer, { VOICE_STYLES, isNatural, score, type AudioState } from "./ReelPlayer";
import { DEFAULT_VOICE, ELEVEN_VOICES } from "@/lib/voices";
import { saveBackgrounds } from "@/app/reel/[id]/actions";
import type { Part } from "@/lib/reel";

// TikTok-style feed: scroll (or swipe) vertically between reels.
// Only the reel in view plays; when it ends the feed scrolls to the next one.
// Every reel has its own background (chosen in the picker and saved). Voice settings are shared.

export default function ReelFeed({
  reelId,
  parts,
  backgrounds,
}: {
  reelId: number;
  parts: Part[];
  backgrounds: string[];
}) {
  const [active, setActive] = useState(0);
  // Saved background of each reel; reels without one get a different video each.
  const [bgs, setBgs] = useState<string[]>(() =>
    parts.map((p, i) => (p.bg && backgrounds.includes(p.bg) ? p.bg : (backgrounds[i % backgrounds.length] ?? ""))),
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  // Browsers only allow sound after the user has touched the page once.
  const [unlocked, setUnlocked] = useState(false);
  // The start tap must also "warm up" the browser voice: phones only allow speech that begins inside a tap.
  const unlock = () => {
    if ("speechSynthesis" in window) {
      const warmUp = new SpeechSynthesisUtterance(" ");
      warmUp.volume = 0;
      window.speechSynthesis.speak(warmUp);
    }
    setUnlocked(true);
  };
  const [saveState, setSaveState] = useState<"saved" | "changed" | "saving">("saved");
  const [voiceOn, setVoiceOn] = useState(true);
  // "eleven:<voice id>" = human-sounding ElevenLabs voice, "system" = the browser's robotic voice
  const [voiceMode, setVoiceMode] = useState<string>(`eleven:${DEFAULT_VOICE}`);
  const elevenMode = voiceMode.startsWith("eleven:");
  const elevenVoice = elevenMode ? voiceMode.slice(7) : DEFAULT_VOICE;
  const [audios, setAudios] = useState<Record<string, AudioState>>({});

  // Fetch the narration of the reel in view, and of the next one (so scrolling is instant).
  useEffect(() => {
    if (!elevenMode || !voiceOn) return;
    for (const i of [active, active + 1]) {
      const key = `${elevenVoice}:${i}`;
      if (i >= parts.length || audios[key]) continue;
      setAudios((prev) => ({ ...prev, [key]: { status: "loading" } }));
      fetch(`/api/tts?reel=${reelId}&part=${i}&voice=${elevenVoice}`, { signal: AbortSignal.timeout(70_000) })
        .then(async (r) => {
          if (r.ok) return r.json();
          const body = await r.json().catch(() => ({}));
          throw new Error(body.error ?? String(r.status));
        })
        .then((data) => setAudios((prev) => ({ ...prev, [key]: { status: "ready", ...data } })))
        .catch((e: Error) => setAudios((prev) => ({ ...prev, [key]: { status: "failed", reason: e.message } })));
    }
  }, [active, elevenMode, elevenVoice, voiceOn, audios, parts.length, reelId]);
  const [styleIdx, setStyleIdx] = useState(0);
  const [voiceUri, setVoiceUri] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voicesChecked, setVoicesChecked] = useState(false);
  // Why the browser voice might stay silent on this device (shown on the reel)
  const systemIssue =
    typeof window !== "undefined" && !("speechSynthesis" in window)
      ? "הדפדפן הזה לא תומך בקול מערכת"
      : voicesChecked && voices.length === 0
        ? "במכשיר הזה אין קולות מערכת"
        : voicesChecked && !voices.some((v) => v.lang.startsWith("he"))
          ? "במכשיר הזה אין קול מערכת בעברית"
          : null;
  const sections = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const load = () => setVoices([...window.speechSynthesis.getVoices()].sort((a, b) => score(b) - score(a)));
    load();
    const checked = setTimeout(() => setVoicesChecked(true), 2000); // some browsers never report any voice
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      clearTimeout(checked);
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, []);

  // Which reel is mostly in view?
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { threshold: 0.6 },
    );
    sections.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [parts.length]);

  const goTo = useCallback((i: number) => {
    sections.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const chosen =
    voices.find((v) => v.voiceURI === voiceUri) ?? (voices[0]?.lang.startsWith("he") ? voices[0] : undefined);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        className="w-full snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none]"
        style={{ height: "calc(100dvh - 215px)", minHeight: 360 }}
      >
        {!unlocked && (
          <button
            onClick={unlock}
            className="fixed inset-0 z-40 flex items-center justify-center bg-ink/80"
          >
            <span className="rounded-2xl border border-mint px-8 py-6 text-2xl font-bold text-mint">
              ▶ לחצו להתחלה עם קול
            </span>
          </button>
        )}
        {parts.map((part, i) => (
          <div
            key={i}
            data-i={i}
            ref={(el) => {
              sections.current[i] = el;
            }}
            className="flex h-full snap-center items-center justify-center py-1"
          >
            <ReelPlayer
              title={part.title}
              scenes={part.scenes}
              active={active === i}
              unlocked={unlocked}
              systemIssue={systemIssue}
              bg={bgs[i]}
              voiceOn={voiceOn}
              styleIdx={styleIdx}
              voice={chosen}
              elevenMode={elevenMode}
              audio={audios[`${elevenVoice}:${i}`]}
              onFinished={() => i < parts.length - 1 && goTo(i + 1)}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-sm">
        {parts.length > 1 && (
          <>
            <button onClick={() => goTo(Math.max(active - 1, 0))} className="border border-mint px-3 py-2 text-mint hover:bg-mint hover:text-ink" aria-label="הקודם">
              ↑
            </button>
            <span className="px-1 text-muted" dir="ltr">
              {active + 1} / {parts.length}
            </span>
            <button onClick={() => goTo(Math.min(active + 1, parts.length - 1))} className="border border-mint px-3 py-2 text-mint hover:bg-mint hover:text-ink" aria-label="הבא">
              ↓
            </button>
          </>
        )}
        <button onClick={() => setVoiceOn((v) => !v)} className="border border-line px-3 py-2 text-muted hover:border-mint">
          {voiceOn ? "🔊 קול" : "🔇 בלי קול"}
        </button>
        {backgrounds.length > 0 && (
          <button
            onClick={() => setPickerOpen(true)}
            className="border border-line px-3 py-2 text-muted hover:border-mint"
          >
            🎬 רקע לרילס הזה
          </button>
        )}
        <button
          disabled={saveState !== "changed"}
          onClick={async () => {
            setSaveState("saving");
            await saveBackgrounds(reelId, bgs);
            setSaveState("saved");
          }}
          className="border border-mint px-3 py-2 text-mint enabled:hover:bg-mint enabled:hover:text-ink disabled:opacity-50"
        >
          {saveState === "saving" ? "שומר..." : saveState === "saved" ? "✓ הרקעים נשמרו" : "💾 שמירת הרקעים"}
        </button>
        <select
          value={voiceMode}
          onChange={(e) => setVoiceMode(e.target.value)}
          className="max-w-[190px] border border-line bg-ink px-2 py-2 text-muted"
          aria-label="בחירת קול"
        >
          {ELEVEN_VOICES.map((v) => (
            <option key={v.id} value={`eleven:${v.id}`}>
              {v.label}
            </option>
          ))}
          <option value="system">🤖 קול מערכת (רובוטי)</option>
        </select>
        {!elevenMode && (
          <>
            <button onClick={() => setStyleIdx((s) => (s + 1) % VOICE_STYLES.length)} className="border border-line px-3 py-2 text-muted hover:border-mint">
              🎙️ {VOICE_STYLES[styleIdx].name}
            </button>
            {voices.length > 1 && (
              <select
                value={voiceUri}
                onChange={(e) => setVoiceUri(e.target.value)}
                className="max-w-[160px] border border-line bg-ink px-2 py-2 text-muted"
                aria-label="בחירת קול מערכת"
              >
                <option value="">קול אוטומטי</option>
                {voices.map((v, i) => (
                  <option key={`${v.voiceURI}-${i}`} value={v.voiceURI}>
                    {isNatural(v) && v.lang.startsWith("he") ? "⭐ " : ""}
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            )}
          </>
        )}
      </div>

      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-ink/95 p-4" onClick={() => setPickerOpen(false)}>
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between pb-3">
            <p className="font-bold">
              בחרו רקע ל-<bdi>{parts[active]?.title}</bdi>
            </p>
            <button className="border border-line px-3 py-1 text-muted">סגירה ✕</button>
          </div>
          <div className="mx-auto grid w-full max-w-2xl grid-cols-3 gap-3 overflow-y-auto pb-6 sm:grid-cols-4">
            {backgrounds.map((file) => (
              <button
                key={file}
                onClick={(e) => {
                  e.stopPropagation();
                  setBgs((prev) => prev.map((b, i) => (i === active ? file : b)));
                  setSaveState("changed");
                  setPickerOpen(false);
                }}
                className={`relative aspect-[9/16] overflow-hidden rounded-xl border-2 ${
                  bgs[active] === file ? "border-mint" : "border-line"
                }`}
              >
                <video
                  src={`/backgrounds/${file}#t=0.5`}
                  preload="metadata"
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
                {bgs[active] === file && (
                  <span className="absolute start-1 top-1 rounded bg-mint px-1.5 text-xs font-bold text-ink">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
