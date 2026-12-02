"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

/**
 * GoatCounter site code: the "xxx" in https://xxx.goatcounter.com.
 * Leave empty to disable visit tracking and hide the counter.
 */
export const GOATCOUNTER_CODE = "";

export function VisitCounter() {
  const [count, setCount] = useState<string | null>(null);

  useEffect(() => {
    if (!GOATCOUNTER_CODE) return;
    fetch(`https://${GOATCOUNTER_CODE}.goatcounter.com/counter/TOTAL.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { count?: string } | null) => {
        const n = Number(String(data?.count ?? "").replace(/\D/g, ""));
        if (n > 0) setCount(n.toLocaleString("es-AR"));
      })
      .catch(() => {});
  }, []);

  if (!GOATCOUNTER_CODE) return null;

  return (
    <>
      <Script
        src="https://gc.zgo.at/count.js"
        data-goatcounter={`https://${GOATCOUNTER_CODE}.goatcounter.com/count`}
        strategy="afterInteractive"
      />
      {/* Fixed height so the footer doesn't shift when the number arrives. */}
      <p className="h-4 text-center text-xs tracking-wide text-zinc-400">
        {count && `${count} visitas`}
      </p>
    </>
  );
}
