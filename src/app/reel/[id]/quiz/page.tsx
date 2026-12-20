import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { TopBar } from "@/components/Brand";
import Quiz from "@/components/Quiz";
import { sql } from "@/lib/db";
import { makeQuiz } from "@/lib/quiz";
import type { Part, Scene } from "@/lib/reel";

export default function QuizPage(props: { params: Promise<{ id: string }> }) {
  return (
    <>
      <TopBar />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-6">
        <Suspense fallback={<p className="text-dim">מכינים לך שאלות...</p>}>
          <QuizLoader params={props.params} />
        </Suspense>
      </main>
    </>
  );
}

async function QuizLoader({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const rows = await sql`select title, scenes, parts from reels where id = ${id}`;
  if (!rows.length) notFound();
  const parts = (rows[0].parts as Part[] | null) ?? [{ title: rows[0].title as string, scenes: rows[0].scenes as Scene[] }];
  const questions = makeQuiz(parts, Number(id));
  if (questions.length < 3) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-lg font-bold text-paper">אין מספיק חומר ברילס הזה בשביל מיני מבחן 😅</p>
        <Link href={`/reel/${id}`} className="font-bold text-mint underline">
          חזרה לרילס
        </Link>
      </div>
    );
  }
  return <Quiz reelId={Number(id)} title={rows[0].title as string} questions={questions} />;
}
