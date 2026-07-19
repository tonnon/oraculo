<div align="center">

# ▓ ORÁCULO ▓

Chat com IA em formato de terminal retrô (tema CRT verde), com efeito de digitação e um assistente com personalidade fixa (system prompt de personagem, não genérico).

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Gemini](https://img.shields.io/badge/Gemini-3.5_Flash-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)](https://aistudio.google.com)

</div>

## Features

- Interface de terminal (fundo preto, texto verde, scanlines e vinheta via CSS, sem imagens)
- Streaming de resposta com efeito de máquina de escrever (o ritmo de exibição é independente da velocidade do streaming)
- IA abre a conversa automaticamente ao carregar a página, antes de qualquer input do usuário
- Persona fixa definida em [`lib/oracle-system-prompt.ts`](lib/oracle-system-prompt.ts), com regras de idioma, tom e formato de resposta
- Easter egg: digitar "white rabbit" ou "siga o coelho branco" dispara uma animação de chuva de caracteres
- Funciona sem chave de API (modo mock, para testar a UI sem custo)

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| UI | [React 19](https://react.dev) + [Tailwind CSS 4](https://tailwindcss.com) |
| IA | [Gemini 3.5 Flash](https://aistudio.google.com) via [Vercel AI SDK](https://ai-sdk.dev) (streaming) |
| Linguagem | TypeScript |

## Como rodar

### Pré-requisitos

- Node.js 20+
- Chave de API do Gemini (grátis) em [aistudio.google.com/apikey](https://aistudio.google.com/apikey)

### Instalação

```bash
npm install
```

### Variável de ambiente

```bash
copy .env.example .env.local   # Windows (cp no macOS/Linux)
```

Preencha `GOOGLE_GENERATIVE_AI_API_KEY` em `.env.local`. A chave é usada apenas no servidor, pelo route handler em [`app/api/chat/route.ts`](app/api/chat/route.ts) — nunca é exposta ao cliente.

Sem a chave, a aplicação roda em modo mock: as respostas são simuladas localmente (mesma UI, mesmos efeitos), e a IA avisa que a chave não foi configurada.

### Desenvolvimento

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
  Terminal.tsx      orquestra as fases da tela (boot → waking → typing → idle)
  BootSequence.tsx  sequência de boot
  MessageStream.tsx histórico de mensagens + linha em digitação (aria-live)
  MatrixRain.tsx    animação da chuva de caracteres (easter egg)
  CRTOverlay.tsx    scanlines, flicker e vinheta (efeito CRT)
hooks/
  useTypewriter.ts  motor de digitação, desacoplado da velocidade do streaming
  useClock.ts       relógio exibido no cabeçalho/rodapé
lib/
  oracle-system-prompt.ts   system prompt: personalidade e regras da IA
```
