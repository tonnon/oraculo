"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS =
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789";
const FONT_SIZE = 18;
const RAIN_MS = 3400;
const FADE_MS = 800;

// Easter egg do coelho branco: chuva digital em canvas que se dissolve sozinha.
export default function MatrixRain({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(onDone, 50);
      return () => clearTimeout(t);
    }

    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !parent || !ctx) {
      onDone();
      return;
    }

    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;

    const cols = Math.ceil(canvas.width / FONT_SIZE);
    const drops = Array.from({ length: cols }, () =>
      Math.floor(Math.random() * -40),
    );

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${FONT_SIZE}px "Courier Prime", monospace`;

    const draw = () => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < cols; i++) {
        const y = drops[i] * FONT_SIZE;
        if (y > 0) {
          const glyph = GLYPHS[(Math.random() * GLYPHS.length) | 0];
          ctx.fillStyle = Math.random() < 0.08 ? "#c8ffd6" : "#00ff41";
          ctx.fillText(glyph, i * FONT_SIZE, y);
        }
        if (y > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i] += 1;
      }
    };

    const interval = setInterval(draw, 50);
    const t1 = setTimeout(() => setFading(true), RAIN_MS);
    const t2 = setTimeout(onDone, RAIN_MS + FADE_MS);
    return () => {
      clearInterval(interval);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 z-40 transition-opacity duration-700 ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    />
  );
}
