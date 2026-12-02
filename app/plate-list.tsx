"use client";

import { useDeferredValue, useMemo, useState, type CSSProperties } from "react";
import type { PlateData } from "@/lib/plates";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[\s\-·./]/g, "")
    .toLowerCase();

export function PlateList({ data }: { data: PlateData }) {
  const { plateLabel, columns, rows } = data;
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const indexed = useMemo(
    () =>
      rows.map((r) => ({
        ...r,
        key: normalize([r.plate, ...r.values].join("")),
      })),
    [rows],
  );

  const results = useMemo(() => {
    const q = normalize(deferredQuery);
    return q ? indexed.filter((r) => r.key.includes(q)) : indexed;
  }, [indexed, deferredQuery]);

  // Plate column sized to its badge; the rest share the remaining width.
  const gridStyle = {
    "--cols": `8.5rem repeat(${Math.max(columns.length, 1)}, minmax(0, 1fr))`,
  } as CSSProperties;
  const gridClass =
    "sm:grid sm:grid-cols-[var(--cols)] sm:items-center sm:gap-6";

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
          placeholder="Buscar por patente, lugar o fecha"
          autoComplete="off"
          className="h-12 w-full rounded-2xl border border-zinc-200 bg-white pl-11 pr-4 text-[15px] text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-4 focus:ring-zinc-900/5 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-600 dark:focus:ring-white/5"
        />
      </label>

      <p className="px-1 text-xs font-medium uppercase tracking-widest text-zinc-400">
        {results.length === rows.length
          ? `${rows.length} ${rows.length === 1 ? "registro" : "registros"}`
          : `${results.length} de ${rows.length}`}
      </p>

      {results.length > 0 ? (
        <div
          style={gridStyle}
          className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        >
          {/* Column names (wider screens) */}
          <div
            aria-hidden
            className={`hidden border-b border-zinc-100 bg-zinc-50/60 px-5 py-2.5 text-[11px] font-medium uppercase tracking-widest text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/60 ${gridClass}`}
          >
            <span>{plateLabel}</span>
            {columns.map((c, i) => (
              <span key={i} className="truncate">
                {c}
              </span>
            ))}
          </div>

          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
            {results.map((r, i) => (
              <li
                key={`${r.plate}-${i}`}
                className={`flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-zinc-50 sm:px-5 sm:py-3.5 dark:hover:bg-zinc-800/40 ${gridClass}`}
              >
                <span className="inline-flex w-fit min-w-28 items-center justify-center rounded-md border border-zinc-300 bg-zinc-50 px-3 py-1.5 font-mono text-sm font-semibold tracking-[0.18em] text-zinc-900 shadow-[inset_0_-1px_0_rgba(0,0,0,0.04)] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100">
                  {r.plate || "—"}
                </span>

                {columns.map((label, c) => (
                  <div key={c} className="min-w-0">
                    {label && (
                      <span className="block text-[11px] font-medium uppercase tracking-widest text-zinc-400 sm:hidden">
                        {label}
                      </span>
                    )}
                    <span className="block truncate text-[15px] text-zinc-700 dark:text-zinc-300">
                      {r.values[c] || (
                        <span className="text-zinc-300 dark:text-zinc-600">
                          —
                        </span>
                      )}
                    </span>
                  </div>
                ))}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-zinc-200 px-6 py-16 text-center text-sm text-zinc-500 dark:border-zinc-800">
          No hay resultados para “{query}”.
        </div>
      )}
    </div>
  );
}
