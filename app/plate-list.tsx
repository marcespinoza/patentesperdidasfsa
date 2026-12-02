"use client";

import { useDeferredValue, useMemo, useState } from "react";
import type { Plate } from "@/lib/plates";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[\s\-·.]/g, "")
    .toLowerCase();

export function PlateList({ plates }: { plates: Plate[] }) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const indexed = useMemo(
    () => plates.map((p) => ({ ...p, key: normalize(`${p.plate}${p.location}`) })),
    [plates],
  );

  const results = useMemo(() => {
    const q = normalize(deferredQuery);
    return q ? indexed.filter((p) => p.key.includes(q)) : indexed;
  }, [indexed, deferredQuery]);

  return (
    <div className="flex flex-col gap-6">
      <label className="group relative block">
        <span className="sr-only">Buscar</span>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-zinc-400 transition-colors group-focus-within:text-zinc-900 dark:group-focus-within:text-zinc-100"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por patente o ubicación"
          autoComplete="off"
          className="h-12 w-full rounded-2xl border border-zinc-200 bg-white pl-11 pr-4 text-[15px] text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-4 focus:ring-zinc-900/5 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-600 dark:focus:ring-white/5"
        />
      </label>

      <p className="px-1 text-xs font-medium uppercase tracking-widest text-zinc-400">
        {results.length === plates.length
          ? `${plates.length} ${plates.length === 1 ? "registro" : "registros"}`
          : `${results.length} de ${plates.length}`}
      </p>

      {results.length > 0 ? (
        <ul className="divide-y divide-zinc-100 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800/70 dark:border-zinc-800 dark:bg-zinc-900">
          {results.map((p, i) => (
            <li
              key={`${p.plate}-${i}`}
              className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-zinc-50 sm:px-5 dark:hover:bg-zinc-800/40"
            >
              <span className="inline-flex min-w-28 shrink-0 items-center justify-center rounded-md border border-zinc-300 bg-zinc-50 px-3 py-1.5 font-mono text-sm font-semibold tracking-[0.18em] text-zinc-900 shadow-[inset_0_-1px_0_rgba(0,0,0,0.04)] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100">
                {p.plate || "—"}
              </span>
              <span className="truncate text-[15px] text-zinc-700 dark:text-zinc-300">
                {p.location || <span className="text-zinc-400">Sin ubicación</span>}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-zinc-200 px-6 py-16 text-center text-sm text-zinc-500 dark:border-zinc-800">
          No hay resultados para “{query}”.
        </div>
      )}
    </div>
  );
}
