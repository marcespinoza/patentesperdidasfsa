import { Suspense } from "react";
import { getPlates } from "@/lib/plates";
import { PlateList } from "./plate-list";
import { VisitCounter } from "./visit-counter";

export default function Home() {
  return (
    <>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-16 sm:py-24">
        <header className="mb-10 px-1">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Patentes perdidas Formosa
          </h1>
          <p className="mt-2 text-[15px] text-zinc-500">
            Busca tu patente para saber si fue encontrada.
          </p>
        </header>

        <Suspense fallback={<ListSkeleton />}>
          <Plates />
        </Suspense>
      </main>

      <footer className="mx-auto w-full max-w-3xl px-5 pb-10">
        <div className="flex flex-col gap-2 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <p className="text-center text-xs tracking-wide text-zinc-400">
            Idea y desarrollo - Marcelo Espinoza - 2026
          </p>
          <VisitCounter />
        </div>
      </footer>
    </>
  );
}

async function Plates() {
  const data = await getPlates();
  return <PlateList data={data} />;
}

function ListSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-6">
      <div className="h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
      <div className="h-3 w-24 rounded bg-zinc-100 dark:bg-zinc-900" />
      <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4">
            <div className="h-7 w-28 rounded-md bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-4 w-40 rounded bg-zinc-100 dark:bg-zinc-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
