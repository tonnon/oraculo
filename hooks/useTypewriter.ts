"use client";

import { RefObject, useCallback, useEffect, useRef } from "react";

type TypewriterOptions = {
  scrollRef: RefObject<HTMLElement | null>;
  onComplete: (text: string) => void;
};

type TypewriterState = {
  buffer: string;
  pos: number;
  ended: boolean;
  running: boolean;
  done: boolean;
  reduced: boolean;
  timer: ReturnType<typeof setTimeout> | undefined;
  cursorTimer: ReturnType<typeof setTimeout> | undefined;
};

const PAUSE_CHARS = /[.,;:?!…]/;

// Os tokens da API alimentam o buffer via feed(); o loop de digitação consome
// o buffer no seu próprio ritmo — a cadência nunca depende do streaming.
export function useTypewriter({
  scrollRef,
  onComplete,
}: TypewriterOptions) {
  const liveRef = useRef<HTMLSpanElement | null>(null);
  const cursorRef = useRef<HTMLSpanElement | null>(null);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const state = useRef<TypewriterState>({
    buffer: "",
    pos: 0,
    ended: false,
    running: false,
    done: false,
    reduced: false,
    timer: undefined,
    cursorTimer: undefined,
  });

  useEffect(() => {
    state.current.reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const current = state.current;
    return () => {
      clearTimeout(current.timer);
      clearTimeout(current.cursorTimer);
    };
  }, []);

  const scrollToEnd = useCallback(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [scrollRef]);

  const finish = useCallback(() => {
    const st = state.current;
    st.running = false;
    st.done = true;
    onCompleteRef.current(st.buffer);
  }, []);

  const tick = useCallback(
    function tick() {
      const st = state.current;
      const node = liveRef.current;
      if (!node) {
        st.timer = setTimeout(tick, 30);
        return;
      }

      if (st.pos < st.buffer.length) {
        if (st.reduced) {
          // digitação quase instantânea quando o usuário prefere menos movimento
          node.textContent = st.buffer;
          st.pos = st.buffer.length;
          scrollToEnd();
          st.timer = setTimeout(tick, 16);
          return;
        }

        const ch = st.buffer[st.pos];
        st.pos += 1;
        node.textContent = (node.textContent ?? "") + ch;

        const cursor = cursorRef.current;
        if (cursor) {
          cursor.classList.add("solid");
          clearTimeout(st.cursorTimer);
          st.cursorTimer = setTimeout(() => {
            cursorRef.current?.classList.remove("solid");
          }, 220);
        }

        scrollToEnd();

        // cadência de um digitador profissional fluente (~160 WPM),
        // com hesitações irregulares ocasionais
        let delay = 34 + Math.random() * 42;
        if (Math.random() < 0.03) delay += 120 + Math.random() * 180;
        const next = st.buffer[st.pos];
        const midEllipsis = ch === "." && next === ".";
        if (!midEllipsis && (PAUSE_CHARS.test(ch) || ch === "\n")) {
          delay += 140 + Math.random() * 160;
        }
        st.timer = setTimeout(tick, delay);
      } else if (st.ended) {
        finish();
      } else {
        // buffer drenado, stream ainda aberto: aguarda mais tokens
        st.timer = setTimeout(tick, 40);
      }
    },
    [finish, scrollToEnd],
  );

  const feed = useCallback(
    (chunk: string) => {
      const st = state.current;
      if (st.done || !chunk) return;
      st.buffer += chunk;
      if (!st.running) {
        st.running = true;
        st.timer = setTimeout(tick, 0);
      }
    },
    [tick],
  );

  const end = useCallback(() => {
    const st = state.current;
    st.ended = true;
    if (!st.running && !st.done) finish();
  }, [finish]);

  const reset = useCallback(() => {
    const st = state.current;
    clearTimeout(st.timer);
    clearTimeout(st.cursorTimer);
    st.buffer = "";
    st.pos = 0;
    st.ended = false;
    st.running = false;
    st.done = false;
    st.timer = undefined;
    st.cursorTimer = undefined;
    if (liveRef.current) liveRef.current.textContent = "";
    cursorRef.current?.classList.remove("solid");
  }, []);

  return { liveRef, cursorRef, feed, end, reset };
}
