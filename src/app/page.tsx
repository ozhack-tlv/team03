import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Label, TopBar } from "@/components/Brand";
import { sql } from "@/lib/db";
import TopicsForm from "@/components/TopicsForm";

export default function Home() {
  return (
    <>
      <TopBar />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-12">
        <section className="flex flex-col gap-3">
          <Label>REEL IT</Label>
          <h1 className="bg-gradient-to-l from-pink-500 to-purple-600 bg-clip-text text-4xl font-extrabold leading-tight text-transparent sm:text-5xl">
            לומדים למבחן... כמו בטיקטוק
            <span className="cursor ms-2" aria-hidden />
          </h1>
          <p className="text-lg text-muted">
            כותבים נושא, ואנחנו מחפשים עליו חומר והופכים אותו לרילסים עם הקראה. בלי כוח, בלי זמן, בלי בלגן.
          </p>
        </section>

        <TopicsForm />

        <section className="flex flex-col gap-4">
          <Label>RECENT REELS</Label>
          <Suspense fallback={<p className="font-mono text-dim">טוען...</p>}>
            <RecentReels />
          </Suspense>
        </section>
      </main>
    </>
  );
}

async function RecentReels() {
  await connection();
  let reels: { id: number; title: string }[] = [];
  try {
    reels = (await sql`select id, title from reels where fix_key is null order by created_at desc limit 12`) as typeof reels;
  } catch {
    return <p className="font-mono text-sm text-ember">לא הצלחנו לטעון רילסים. בקשו מ-Claude להריץ npm run db.</p>;
  }
  if (!reels.length) return <p className="font-mono text-dim">עוד אין רילסים. תהיו הראשונים!</p>;
  return (
    <ul className="flex flex-col divide-y divide-line border-y border-line">
      {reels.map((r) => (
        <li key={r.id}>
          <Link href={`/reel/${r.id}`} className="flex items-center gap-3 py-3 hover:text-mint">
            <span>▶</span>
            <bdi>{r.title}</bdi>
          </Link>
        </li>
      ))}
    </ul>
  );
}
