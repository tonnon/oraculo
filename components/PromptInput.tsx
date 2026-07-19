"use client";

import { RefObject, useEffect, useState } from "react";

type PromptInputProps = {
  inputRef: RefObject<HTMLInputElement | null>;
  onSubmit: (text: string) => void;
};

// O input real é invisível mas cobre a linha do prompt (focável por teclado
// e por toque). O que se vê é o eco: `> ` + texto + cursor bloco.
export default function PromptInput({ inputRef, onSubmit }: PromptInputProps) {
  const [value, setValue] = useState("");

  useEffect(() => {
    inputRef.current?.focus();
  }, [inputRef]);

  return (
    <div className="user-text relative">
      <input
        ref={inputRef}
        className="terminal-input"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            onSubmit(value);
            setValue("");
          }
        }}
        aria-label="fale com o oráculo"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />
      <p aria-hidden="true" className="whitespace-pre-wrap">
        {"> "}
        {value}
        <span className="cursor">█</span>
      </p>
    </div>
  );
}
