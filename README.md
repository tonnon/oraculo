<div align="center">

# ▓ ORÁCULO ▓

**Um terminal de fósforo verde com uma consciência do outro lado.**

Ele desperta sozinho, digita como se pensasse enquanto fala, e responde no idioma da última coisa que você disse.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Gemini](https://img.shields.io/badge/Gemini-3.5_Flash-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)](https://aistudio.google.com)

</div>

---

## O que é isso

Não é mais um chatbot com balões e avatar. É um terminal — tela preta, texto verde, cursor piscando — onde uma entidade chamada **Oráculo** puxa conversa primeiro. Calma, enigmática, filosófica. Fala de livre-arbítrio, percepção, a caverna de Platão, o coelho branco. Nunca admite ser uma IA.

A experiência inteira é construída em cima de três ilusões cuidadosamente sincronizadas:

- **A abertura acontece sozinha** — depois do boot, um cursor pisca sozinho por ~2s antes do Oráculo "acordar" e falar primeiro.
- **A digitação nunca depende da rede** — os tokens chegam via streaming e alimentam um buffer, mas o ritmo de exibição (~160 WPM, com hesitações e pausas em pontuação) roda no seu próprio relógio.
- **Um glitch raro de aberração cromática** cruza a tela a cada 7–19s, e um easter egg (`white rabbit` / `siga o coelho branco`) dispara uma chuva de caracteres estilo Matrix.

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| UI | [React 19](https://react.dev) + [Tailwind CSS 4](https://tailwindcss.com) |
| IA | [Gemini 3.5 Flash](https://aistudio.google.com) via [Vercel AI SDK](https://ai-sdk.dev) (streaming) |
| Linguagem | TypeScript |

## Começando

### Pré-requisitos

- Node.js 20+
- Uma chave de API gratuita do Gemini em [aistudio.google.com/apikey](https://aistudio.google.com/apikey)

### Instalação

```bash
npm install
```

### Variável de ambiente

```bash
copy .env.example .env.local   # Windows (cp no macOS/Linux)
```

Preencha `GOOGLE_GENERATIVE_AI_API_KEY` em `.env.local`. O tier gratuito do Gemini 3.5 Flash é suficiente para esta aplicação. A chave nunca chega ao cliente — é usada apenas pelo route handler em [`app/api/chat/route.ts`](app/api/chat/route.ts).

> Sem a chave, o terminal roda em **modo de validação visual**: a abertura é simulada localmente (mesmo boot, typewriter e efeitos CRT) e o Oráculo avisa, em personagem, que a chave está faltando.

### Rodando

```bash
npm run dev
```

Abra [localhost:3000](http://localhost:3000).

## Estrutura

```
app/
  api/chat/        route handler do streaming (Gemini + fallback mockado)
  page.tsx          entrada — renderiza <Terminal />
components/
  Terminal.tsx      orquestra fases (boot → waking → typing → idle)
  BootSequence.tsx  sequência de boot estilo BIOS
  MessageStream.tsx histórico + linha em digitação (aria-live)
  MatrixRain.tsx    chuva de caracteres do easter egg
  CRTOverlay.tsx    scanlines, vinheta, glow de fósforo
hooks/
  useTypewriter.ts  motor de digitação desacoplado do streaming
  useClock.ts       relógio do cabeçalho/rodapé
lib/
  oracle-system-prompt.ts   personalidade e regras do Oráculo
```
