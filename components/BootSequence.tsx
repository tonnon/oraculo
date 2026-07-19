"use client";

import { useEffect, useState } from "react";

type Stage = "flash" | "line" | "open";

const FLASH_MS = 200;
const LINE_MS = 350;
const OPEN_MS = 500;

// Power-on de CRT clássico: flash branco-esverdeado, linha horizontal que
// expande e "abre" a tela em duas metades.
export default function BootSequence({ onDone }: { onDone: () => void }) {
  const [stage, setStage] = useState<Stage>("flash");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(onDone, 50);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setStage("line"), FLASH_MS);
    const t2 = setTimeout(() => setStage("open"), FLASH_MS + LINE_MS);
    const t3 = setTimeout(onDone, FLASH_MS + LINE_MS + OPEN_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onDone]);

  return (
    <div
      className="boot pointer-events-none absolute inset-0 z-50"
      data-stage={stage}
      aria-hidden="true"
    >
      <div className="boot-panel boot-panel-top" />
      <div className="boot-panel boot-panel-bottom" />
      <div className="boot-line" />
      <div className="boot-flash" />
    </div>
  );
}
