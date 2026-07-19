"use client";

import { useClock } from "@/hooks/useClock";

export function TerminalHeader() {
  const { clock } = useClock();
  return (
    <header className="user-text relative z-10 flex items-center justify-between px-4 pb-2 pt-3 text-[0.8em] tracking-wide sm:px-6">
      <span suppressHydrationWarning>{clock}</span>
    </header>
  );
}

export function TerminalFooter() {
  const { year } = useClock();
  return (
    <footer className="user-text relative z-10 flex items-center justify-end px-4 pb-3 pt-2 text-[0.8em] tracking-wide sm:px-6">
      <span suppressHydrationWarning>{year}</span>
    </footer>
  );
}
