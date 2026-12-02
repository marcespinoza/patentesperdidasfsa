import type { ReactNode } from "react";
import { getPlates } from "@/lib/plates";
import { PlateList } from "./plate-list";
import { VisitCounter } from "./visit-counter";

export default function Home() {
  return (
    <>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
        <Content />
      </main>

      <footer className="mx-auto w-full max-w-4xl px-4 pb-10 sm:px-6">
        <div className="flex flex-col gap-2 border-t border-white/10 pt-6">
          <p className="text-center text-xs tracking-wide text-white/45">
            Idea y desarrollo - Marcelo Espinoza - 2026
          </p>
          <VisitCounter />
        </div>
      </footer>
    </>
  );
}

async function Content() {
  const data = await getPlates();
  // The site is rebuilt from the sheet, so build time = last data refresh.
  const updatedAt = new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date());
  const [updatedDate, updatedTime] = updatedAt.split(", ");

  return (
    <div className="flex flex-col gap-8">
      <Hero>
        <StatCard label="Patentes registradas" icon={<TrendIcon />}>
          {data.rows.length.toLocaleString("es-AR")}
        </StatCard>
        <StatCard label="Última actualización" icon={<ClockIcon />}>
          {updatedTime}
          <span className="ml-2 text-lg font-normal text-white/55">
            {updatedDate}
          </span>
        </StatCard>
      </Hero>

      <PlateList data={data} />
    </div>
  );
}

function Hero({ children }: { children: ReactNode }) {
  return (
    <section className="glass rounded-3xl p-6 sm:p-10">
      <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
        Patentes perdidas Formosa
      </h1>
      <p className="mt-3 text-base text-white/60 sm:text-lg">
        Busca tu patente para saber si fue encontrada.
      </p>
      <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5">
        {children}
      </div>
    </section>
  );
}

function StatCard({
  label,
  icon,
  children,
}: {
  label: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="glass rounded-2xl bg-gradient-to-br from-white/[0.12] to-white/[0.03] p-5 sm:p-6">
      <div className="flex items-center justify-between text-sm text-white/70">
        <span>{label}</span>
        <span className="text-white/80">{icon}</span>
      </div>
      <p className="mt-3 text-3xl font-medium tracking-tight text-white sm:text-4xl">
        {children}
      </p>
    </div>
  );
}

function TrendIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m3 17 6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
