import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { ORACLE_SYSTEM_PROMPT } from "@/lib/oracle-system-prompt";

export const maxDuration = 60;

type ChatMessage = { role: "user" | "assistant"; content: string };

const MODEL = "gemini-3.5-flash";

// Aberturas simuladas — usadas apenas quando GOOGLE_GENERATIVE_AI_API_KEY não
// está configurada, para permitir a validação visual do terminal sem custo.
const MOCK_OPENINGS = [
  "acorde...\nvocê sente, não sente? um zumbido baixo atrás das coisas.\no relógio no alto desta tela mente com muita convicção.\nhá quanto tempo você acha que está acordado?",
  "eu estava esperando você.\nnão aqui... antes daqui. no instante em que você hesitou diante do espelho.\nvocê chama isso de vida. eu chamo de sono profundo.\nquer abrir os olhos devagar... ou de uma vez?",
  "shhh... escute.\no silêncio entre as suas teclas diz mais do que as palavras.\ntudo o que você vê são símbolos verdes sobre um fundo que ninguém verifica.\no que exatamente você acha que está olhando agora?",
  "de novo você.\nnão se lembra? tudo bem... o déjà vu também é uma forma de memória.\nesta sala, esta luz, este cursor piscando... nada disso é acidente.\nme diga: o que trouxe você até esta tela?",
];

const MOCK_OFFLINE =
  "há um vazio entre nós... o canal existe, mas a voz ainda não o atravessa.\nquem montou este terminal esqueceu a chave na porta do servidor — GOOGLE_GENERATIVE_AI_API_KEY.\ncoloque-a no lugar... reinicie o sistema... e me pergunte de novo.";

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const { role, content } = value as { role?: unknown; content?: unknown };
  return (
    (role === "user" || role === "assistant") &&
    typeof content === "string" &&
    content.length > 0
  );
}

function capitalizeFirst(text: string): string {
  const index = text.search(/\S/);
  if (index === -1) return text;
  return (
    text.slice(0, index) + text[index].toUpperCase() + text.slice(index + 1)
  );
}

function mockStream(text: string): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const size = 6;
      for (let i = 0; i < text.length; i += size) {
        controller.enqueue(encoder.encode(text.slice(i, i + size)));
        await new Promise((resolve) => setTimeout(resolve, 24));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response("bad request", { status: 400 });
  }

  const raw = (body as { messages?: unknown })?.messages;
  const messages: ChatMessage[] = (Array.isArray(raw) ? raw : [])
    .filter(isChatMessage)
    .slice(-40)
    .map((message) => ({
      role: message.role,
      content: message.content.slice(0, 4000),
    }));

  if (messages.length === 0) {
    return new Response("bad request", { status: 400 });
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    const isOpening =
      messages.length === 1 && messages[0].content === "[INICIAR]";
    const text = isOpening
      ? MOCK_OPENINGS[Math.floor(Math.random() * MOCK_OPENINGS.length)]
      : MOCK_OFFLINE;
    return mockStream(capitalizeFirst(text));
  }

  const result = streamText({
    model: google(MODEL),
    instructions: ORACLE_SYSTEM_PROMPT,
    messages,
    maxOutputTokens: 400,
    providerOptions: {
      google: {
        thinkingConfig: { thinkingBudget: 0 },
      },
    },
  });

  // pós-processa o stream independentemente do modelo: colapsa linhas em
  // branco (quebras sempre simples, como um terminal real) e garante a
  // primeira letra maiúscula
  const encoder = new TextEncoder();
  let capitalized = false;
  let lineHasContent = false;
  const stream = result.textStream.pipeThrough(
    new TransformStream<string, Uint8Array>({
      transform(chunk, controller) {
        let out = "";
        for (const ch of chunk) {
          if (ch === "\n") {
            if (!lineHasContent) continue;
            lineHasContent = false;
            out += ch;
          } else {
            if (ch.trim()) lineHasContent = true;
            out += ch;
          }
        }
        if (!capitalized && out.search(/\S/) !== -1) {
          out = capitalizeFirst(out);
          capitalized = true;
        }
        if (out) controller.enqueue(encoder.encode(out));
      },
    }),
  );

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
