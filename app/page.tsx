import { Suspense } from "react";
import { getPlates } from "@/lib/plates";
import { PlateList } from "./plate-list";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-16 sm:py-24">
      <header className="mb-10 px-1">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Patentes perdidas
        </h1>
        <p className="mt-2 text-[15px] text-zinc-500">
          Busca tu patente para saber si fue encontrada.
        </p>
      </header>

      <Suspense fallback={<ListSkeleton />}>
        <Plates />
      </Suspense>
    </main>
  );
}

async function Plates() {
  const result = await getPlates();

  if (!result.ok) {
    console.error(result.error);
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
        No se pudo cargar la lista. Intenta nuevamente más tarde.
      </div>
    );
  }

  return <PlateList plates={result.plates} />;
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
