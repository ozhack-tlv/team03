"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { makeFixReels, type FixReel } from "@/app/reel/[id]/quiz/actions";
import type { Question } from "@/lib/quiz";

const LEVEL = { easy: "🟢 קלה", medium: "🟡 בינונית", hard: "🔴 קשה" } as const;
const STORAGE_KEY = "fixReels";

// The score of every full quiz is remembered in this browser, for the progress list on the "fix" page.
function rememberScore(reelId: number, title: string, score: number, total: number) {
  try {
    const old: unknown[] = JSON.parse(localStorage.getItem("quizScores") ?? "[]");
    localStorage.setItem("quizScores", JSON.stringify([{ reelId, title, score, total, at: Date.now() }, ...old].slice(0, 40)));
  } catch {}
}

function rememberFixes(ids: number[]) {
  try {
    const old: number[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set([...ids, ...old])]));
  } catch {}
}

export default function Quiz({ reelId, title, questions: all }: { reelId: number; title: string; questions: Question[] }) {
  const [retry, setRetry] = useState(false); // true while practising only the mistakes
  const [questions, setQuestions] = useState<Question[]>(all); // all questions, or only the ones answered wrong
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [fixes, setFixes] = useState<FixReel[] | null>(null);
  const [pending, startTransition] = useTransition();

  const done = answers.length === questions.length;
  const q = questions[i];

  function pick(n: number) {
    if (picked !== null) return;
    setPicked(n);
  }

  function next() {
    const given = [...answers, picked];
    setAnswers(given);
    setPicked(null);
    if (given.length === questions.length) {
      if (!retry) {
        rememberScore(reelId, title, questions.filter((qq, k) => given[k] === qq.correct).length, questions.length);
      }
      const wrong = questions.filter((qq, k) => given[k] !== qq.correct).map((qq) => qq.id);
      if (wrong.length) {
        startTransition(async () => {
          const made = await makeFixReels(reelId, wrong);
          rememberFixes(made.map((m) => m.id));
          setFixes(made);
        });
      }
    } else {
      setI(i + 1);
    }
  }

  if (done) {
    const score = questions.filter((qq, k) => answers[k] === qq.correct).length;
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="flex flex-col gap-5">
        <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-purple-600 p-6 text-center text-white shadow-lg">
          <p className="text-6xl">{score === questions.length ? "🏆" : score >= questions.length / 2 ? "🔥" : "💪"}</p>
          <p className="mt-2 text-5xl font-extrabold">
            {score}/{questions.length}
          </p>
          <p className="mt-1 text-lg font-bold">ציון: {pct}</p>
          <p className="text-sm opacity-90">
            {score === questions.length ? "מושלם! אתם שולטים בחומר" : "כמעט! עוד סיבוב וזה אצלכם"}
          </p>
        </div>

        <ul className="flex flex-col gap-2">
          {questions.map((qq, k) => {
            const ok = answers[k] === qq.correct;
            return (
              <li key={qq.id} className={`rounded-2xl border-2 p-3 text-sm ${ok ? "border-green-400 bg-green-50" : "border-pink-400 bg-pink-50"}`}>
                <p className="font-bold text-paper">
                  {ok ? "✅" : "❌"} שאלה {k + 1} · {LEVEL[qq.level]}
                </p>
                {!ok && (
                  <p className="mt-1 text-muted">
                    ענית: <b>{answers[k] === null ? "—" : qq.options[answers[k]!]}</b> · נכון: <b>{qq.answer}</b>
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        {score < questions.length && (
          <div className="rounded-3xl border-2 border-purple-300 bg-white p-4">
            <p className="font-extrabold text-paper">🛠️ הכנו לך רילס קצר על כל טעות</p>
            {pending || !fixes ? (
              <p className="mt-2 text-sm text-muted">מכינים את הרילס... ⏳</p>
            ) : (
              <>
                <ul className="mt-2 flex flex-col gap-1">
                  {fixes.map((f) => (
                    <li key={f.id}>
                      <Link href={`/reel/${f.id}`} className="font-bold text-mint hover:underline">
                        ▶ <bdi>{f.title}</bdi>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/fixes"
                  className="mt-3 inline-block rounded-full bg-gradient-to-l from-pink-500 to-purple-600 px-5 py-2 font-extrabold text-white"
                >
                  לכל הרילים שלי לתיקון
                </Link>
              </>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {score < questions.length && (
            <button
              onClick={() => {
                setQuestions(questions.filter((qq, k) => answers[k] !== qq.correct));
                setRetry(true);
                setI(0);
                setPicked(null);
                setAnswers([]);
                setFixes(null);
              }}
              className="flex-1 rounded-full bg-gradient-to-l from-pink-500 to-purple-600 py-3 font-extrabold text-white"
            >
              🎯 רק על הטעויות
            </button>
          )}
          <button
            onClick={() => {
              setQuestions(all);
              setRetry(false);
              setI(0);
              setPicked(null);
              setAnswers([]);
              setFixes(null);
            }}
            className="flex-1 rounded-full border-2 border-purple-300 py-3 font-extrabold text-mint"
          >
            🔁 עוד סיבוב
          </button>
          <Link href={`/reel/${reelId}`} className="flex-1 rounded-full border-2 border-purple-300 py-3 text-center font-extrabold text-mint">
            ↩ חזרה לרילס
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm font-bold">
        <span className="text-muted">
          <bdi>{title}</bdi>
        </span>
        <span className="rounded-full bg-purple-100 px-3 py-1 text-mint">{LEVEL[q.level]}</span>
      </div>
      <div className="flex gap-1.5" aria-hidden>
        {questions.map((_, k) => (
          <span key={k} className={`h-2 flex-1 rounded-full ${k < i ? "bg-pink-500" : k === i ? "bg-purple-600" : "bg-purple-100"}`} />
        ))}
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-pink-500 to-purple-600 p-5 text-white shadow-lg">
        <p className="text-sm font-bold opacity-90">
          שאלה {i + 1} מתוך {questions.length} · מה חסר במשפט?
        </p>
        <p className="mt-2 text-xl font-extrabold leading-snug">{q.prompt}</p>
      </div>

      <div className="grid gap-3">
        {q.options.map((opt, n) => {
          const state =
            picked === null
              ? "border-purple-200 bg-white hover:border-pink-400 hover:bg-pink-50 active:scale-[0.98]"
              : n === q.correct
                ? "border-green-500 bg-green-100"
                : n === picked
                  ? "border-pink-500 bg-pink-100"
                  : "border-purple-100 bg-white opacity-60";
          return (
            <button
              key={n}
              onClick={() => pick(n)}
              disabled={picked !== null}
              className={`rounded-2xl border-2 px-4 py-3 text-start text-lg font-bold text-paper transition ${state}`}
            >
              {picked !== null && n === q.correct ? "✅ " : picked === n ? "❌ " : ""}
              <bdi>{opt}</bdi>
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="reel-pop flex flex-col gap-3">
          <p className={`rounded-2xl p-3 text-sm font-bold ${picked === q.correct ? "bg-green-100 text-green-800" : "bg-pink-100 text-pink-800"}`}>
            {picked === q.correct ? "🎉 צדקת! " : "😅 טעית. "}
            {q.explanation}
          </p>
          <button onClick={next} className="rounded-full bg-gradient-to-l from-pink-500 to-purple-600 py-3 text-lg font-extrabold text-white shadow">
            {i + 1 === questions.length ? "לציון 🏁" : "הבאה ➡️"}
          </button>
        </div>
      )}
    </div>
  );
}
