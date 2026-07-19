"use client";

import { useEffect, useState } from "react";

// Relógio ao vivo no formato `09:35:46 PM | Dec 11 2026`.
// Começa vazio no servidor para evitar divergência de hidratação.
export function useClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return { clock: "", year: "" };

  const time = now.toLocaleTimeString("en-US", {
    hour12: true,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const date = now
    .toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    })
    .replace(",", "");

  return { clock: `${time} | ${date}`, year: String(now.getFullYear()) };
}
