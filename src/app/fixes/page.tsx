import { TopBar } from "@/components/Brand";
import FixList from "@/components/FixList";

export default function FixesPage() {
  return (
    <>
      <TopBar />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8">
        <h1 className="bg-gradient-to-l from-pink-500 to-purple-600 bg-clip-text text-3xl font-extrabold text-transparent">
          🛠️ הרילים שלי לתיקון
        </h1>
        <FixList />
      </main>
    </>
  );
}
