"use client";

import { ReactNode, RefObject } from "react";
import type { Message, Phase } from "./Terminal";

type MessageStreamProps = {
  messages: Message[];
  phase: Phase;
  liveRef: RefObject<HTMLSpanElement | null>;
  cursorRef: RefObject<HTMLSpanElement | null>;
  scrollRef: RefObject<HTMLDivElement | null>;
  children?: ReactNode;
};

// Fluxo de texto puro: sem balões, sem avatares, sem timestamps.
// Mensagens concluídas ficam na região aria-live; a linha em digitação é
// escrita direto no nó de texto (via ref) e escondida de leitores de tela
// até ser consolidada.
export default function MessageStream({
  messages,
  phase,
  liveRef,
  cursorRef,
  scrollRef,
  children,
}: MessageStreamProps) {
  return (
    <div
      ref={scrollRef}
      className="terminal-scroll relative z-10 flex-1 overflow-y-auto px-4 py-4 sm:px-8 sm:py-6"
    >
      <div aria-live="polite">
        {messages.map((message, index) =>
          message.role === "oracle" ? (
            <p key={index} className="oracle-text mb-3 whitespace-pre-wrap">
              {message.content}
            </p>
          ) : (
            <p key={index} className="user-text mb-3 whitespace-pre-wrap">
              {"> "}
              {message.content}
            </p>
          ),
        )}
      </div>
      <p aria-hidden="true" className="oracle-text whitespace-pre-wrap">
        <span ref={liveRef} />
        {(phase === "waking" || phase === "typing") && (
          <span ref={cursorRef} className="cursor">
            █
          </span>
        )}
      </p>
      {children}
    </div>
  );
}
