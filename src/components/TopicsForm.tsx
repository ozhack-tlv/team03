"use client";

import { useState } from "react";
import { createReel } from "@/app/actions";

// The "paste your material" form. Several topics can be added; each becomes reels in one feed.
export default function TopicsForm() {
  const [count, setCount] = useState(1);
  return (
    <form action={createReel} className="flex flex-col gap-4 border border-line p-6">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-3 border-b border-line pb-4 last:border-b-0 last:pb-0">
          <p className="font-mono text-sm text-mint">נושא {i + 1}</p>
          <label className="flex items-center gap-3 border-b border-line pb-3">
            <span dir="ltr" className="font-mono text-mint">&gt;</span>
            <input
              name="title"
              required={i === 0}
              maxLength={80}
              placeholder="על מה המבחן? (למשל: מלחמת העולם הראשונה)"
              className="w-full bg-transparent text-paper placeholder:text-dim focus:outline-none"
            />
          </label>
          <label className="flex items-start gap-3">
            <span dir="ltr" className="pt-0.5 font-mono text-mint">&gt;</span>
            <textarea
              name="material"
              required={i === 0}
              maxLength={6000}
              rows={6}
              placeholder="מדביקים כאן את חומר הלימוד. אפשר הרבה, נחלק לכמה רילסים לגלילה."
              className="w-full resize-none bg-transparent text-paper placeholder:text-dim focus:outline-none"
            />
          </label>
        </div>
      ))}
      <div className="flex flex-wrap gap-3">
        <button className="w-fit border border-mint px-5 py-2 font-mono text-mint transition hover:bg-mint hover:text-ink">
          ✨ צרו לי רילס
        </button>
        {count < 6 && (
          <button
            type="button"
            onClick={() => setCount((c) => c + 1)}
            className="w-fit border border-line px-5 py-2 font-mono text-muted transition hover:border-mint"
          >
            ➕ עוד נושא
          </button>
        )}
      </div>
    </form>
  );
}
