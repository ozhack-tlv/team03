"use client";

import { useActionState, useState } from "react";
import { createReel } from "@/app/actions";
import { SUBJECTS, SUBJECTS_WITH_UNITS } from "@/lib/subjects";

// Write a topic and the site finds material and makes reels. Students can also paste their own material.
export default function TopicsForm() {
  const [count, setCount] = useState(1);
  const [subject, setSubject] = useState("");
  const [state, action, pending] = useActionState(createReel, null);
  // After an error the server sends back what was typed; the form is rebuilt with those values.
  const v = state?.values;
  const shown = Math.max(count, v?.titles.length ?? 1);
  return (
    <form key={state?.nonce ?? 0} action={action} className="flex flex-col gap-4 border border-line p-6">
      {Array.from({ length: shown }, (_, i) => (
        <div key={i} className="flex flex-col gap-3 border-b border-line pb-4 last:border-b-0 last:pb-0">
          <label className="flex items-center gap-3 border-b border-line pb-3">
            <span dir="ltr" className="font-mono text-mint">&gt;</span>
            <input
              name="title"
              defaultValue={v?.titles[i] ?? ""}
              required={i === 0}
              maxLength={80}
              placeholder={i === 0 ? "על מה המבחן? למשל: המהפכה הצרפתית" : "עוד נושא..."}
              className="w-full bg-transparent py-2 text-base text-paper placeholder:text-dim focus:outline-none"
            />
          </label>
          <details className="text-sm text-muted" open={!!v?.materials[i]}>
            <summary className="cursor-pointer select-none hover:text-mint">
              יש לכן חומר משלכן? הדביקו אותו (לא חובה, אחרת נחפש בעצמנו)
            </summary>
            <textarea
              name="material"
              defaultValue={v?.materials[i] ?? ""}
              maxLength={6000}
              rows={5}
              placeholder="מדביקים כאן את חומר הלימוד..."
              className="mt-3 w-full resize-none border border-line bg-transparent p-3 text-paper placeholder:text-dim focus:outline-none"
            />
          </details>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <label className="flex items-center gap-3">
          <span className="font-mono text-mint">איזה מקצוע?</span>
          <select
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded-lg border border-line bg-white px-3 py-1.5 font-bold text-paper"
          >
            <option value="">לא משנה</option>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        {SUBJECTS_WITH_UNITS.includes(subject) && (
          <label className="flex items-center gap-3">
            <span className="font-mono text-mint">כמה יחידות?</span>
            <select name="units" defaultValue={v?.units ?? ""} className="rounded-lg border border-line bg-white px-3 py-1.5 font-bold text-paper">
              <option value="">עוד לא ביחידות</option>
              <option value="3">3 יחידות</option>
              <option value="4">4 יחידות</option>
              <option value="5">5 יחידות</option>
            </select>
          </label>
        )}
      </div>
      <label className="flex flex-wrap items-center gap-3 text-sm">
        <span className="font-mono text-mint">לאיזו כיתה?</span>
        <select name="grade" defaultValue={v?.grade ?? ""} className="rounded-lg border border-line bg-white px-3 py-1.5 font-bold text-paper">
          <option value="">לא משנה</option>
          {["ז", "ח", "ט", "י", "יא", "יב"].map((g) => (
            <option key={g} value={g}>
              כיתה {g}׳
            </option>
          ))}
        </select>
        <span className="text-xs text-dim">כיתה נמוכה = סיכום קצר ומשפטים קצרים</span>
      </label>
      <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <legend className="mb-2 font-mono text-mint">איזה סגנון?</legend>
        <label className="flex cursor-pointer items-center gap-2 py-2">
          <input type="radio" name="style" value="summary" defaultChecked={v?.style !== "town"} className="accent-[#9333ea]" />
          📝 סיכום רגיל
        </label>
        <label className="flex cursor-pointer items-center gap-2 py-2">
          <input type="radio" name="style" value="town" defaultChecked={v?.style === "town"} className="accent-[#9333ea]" />
          🏘️ "בעיירה הזאת..."
        </label>
      </fieldset>
      {state?.error && <p className="font-mono text-sm text-ember">{state.error}</p>}
      <div className="flex flex-wrap gap-3">
        <button
          disabled={pending}
          className="w-fit border border-mint px-5 py-2 font-mono text-mint transition enabled:hover:bg-mint enabled:hover:text-ink disabled:opacity-60"
        >
          {pending ? "מחפשים חומר ויוצרים... ⏳" : "✨ צרו לי רילס"}
        </button>
        {shown < 6 && !pending && (
          <button
            type="button"
            onClick={() => setCount(shown + 1)}
            className="w-fit border border-line px-5 py-2 font-mono text-muted transition hover:border-mint"
          >
            ➕ עוד נושא
          </button>
        )}
      </div>
    </form>
  );
}
