"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import BootSequence from "./BootSequence";
import CRTOverlay from "./CRTOverlay";
import MatrixRain from "./MatrixRain";
import MessageStream from "./MessageStream";
import PromptInput from "./PromptInput";
import { TerminalFooter, TerminalHeader } from "./StatusBar";
import { useTypewriter } from "@/hooks/useTypewriter";

export type Message = {
  role: "user" | "oracle";
  content: string; // texto exibido na tela
  apiContent?: string; // variante enviada à API (anotações do sistema)
  local?: boolean; // mensagens diegéticas locais, nunca enviadas à API
};

export type Phase = "boot" | "waking" | "typing" | "idle";

const ERROR_TEXT =
  "A conexão foi interrompida... o sistema resiste. tente novamente.";

const RAIN_NOTE =
  "\n\n[sistema: uma chuva digital de caracteres verdes — katakana e números — acabou de cascatear pela tela diante do usuário e se dissolveu]";

export default function Terminal() {
  const [phase, setPhase] = useState<Phase>("boot");
  const [messages, setMessages] = useState<Message[]>([]);
  const [rain, setRain] = useState(false);
  const [glitching, setGlitching] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const errorRef = useRef(false);

  const { liveRef, cursorRef, feed, end, reset } = useTypewriter({
    scrollRef,
    onComplete: (text) => {
      const local = errorRef.current;
      errorRef.current = false;
      flushSync(() => {
        if (text) {
          setMessages((prev) => [...prev, { role: "oracle", content: text, local }]);
        }
        setPhase("idle");
      });
      reset();
      const el = scrollRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    },
  });

  const requestOracle = useCallback(
    async (history: Message[]) => {
      setPhase("typing");
      reset();
      try {
        const payload = [
          { role: "user", content: "[INICIAR]" },
          ...history
            .filter((message) => !message.local)
            .map((message) => ({
              role: message.role === "oracle" ? "assistant" : "user",
              content: message.apiContent ?? message.content,
            })),
        ];
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: payload }),
        });
        if (!res.ok || !res.body) throw new Error("bad response");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let received = false;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          if (chunk) {
            received = true;
            feed(chunk);
          }
        }
        const tail = decoder.decode();
        if (tail) {
          received = true;
          feed(tail);
        }
        if (!received) throw new Error("empty response");
        end();
      } catch {
        errorRef.current = true;
        reset();
        feed(ERROR_TEXT);
        end();
      }
    },
    [feed, end, reset],
  );

  // depois do boot: cursor piscando sozinho por ~2s, então o Oráculo desperta
  useEffect(() => {
    if (phase !== "waking") return;
    const t = setTimeout(() => {
      void requestOracle([]);
    }, 2100);
    return () => clearTimeout(t);
  }, [phase, requestOracle]);

  // glitch raro de aberração cromática
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    let offTimer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(
        () => {
          if (!alive) return;
          setGlitching(true);
          offTimer = setTimeout(() => setGlitching(false), 130);
          schedule();
        },
        7000 + Math.random() * 12000,
      );
    };
    schedule();
    return () => {
      alive = false;
      clearTimeout(timer);
      clearTimeout(offTimer);
    };
  }, []);

  const handleSubmit = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text) {
        // enter vazio: se a abertura falhou, tenta despertar de novo
        const hasOracle = messages.some(
          (message) => message.role === "oracle" && !message.local,
        );
        if (!hasOracle) {
          void requestOracle(messages.filter((m) => m.role === "user"));
        }
        return;
      }

      const lower = text.toLowerCase();
      const whiteRabbit =
        lower.includes("white rabbit") ||
        lower.includes("siga o coelho branco");

      const message: Message = {
        role: "user",
        content: text,
        apiContent: whiteRabbit ? text + RAIN_NOTE : undefined,
      };
      const next = [...messages, message];
      setMessages(next);
      if (whiteRabbit) setRain(true);
      void requestOracle(next);
    },
    [messages, requestOracle],
  );

  const handleBootDone = useCallback(() => setPhase("waking"), []);
  const handleRainDone = useCallback(() => setRain(false), []);

  const focusInput = useCallback(() => {
    if (window.getSelection()?.toString()) return;
    inputRef.current?.focus();
  }, []);

  return (
    <div
      className="terminal fixed inset-0 bg-black p-2 sm:p-4"
      onClick={focusInput}
    >
      <div
        className={`crt-frame relative flex h-full flex-col overflow-hidden border border-[color:var(--green-frame)] ${
          glitching ? "glitching" : ""
        }`}
      >
        <TerminalHeader />
        <MessageStream
          messages={messages}
          phase={phase}
          liveRef={liveRef}
          cursorRef={cursorRef}
          scrollRef={scrollRef}
        >
          {phase === "idle" && (
            <PromptInput inputRef={inputRef} onSubmit={handleSubmit} />
          )}
        </MessageStream>
        <TerminalFooter />
        <CRTOverlay />
        {rain && <MatrixRain onDone={handleRainDone} />}
        {phase === "boot" && <BootSequence onDone={handleBootDone} />}
      </div>
    </div>
  );
}
