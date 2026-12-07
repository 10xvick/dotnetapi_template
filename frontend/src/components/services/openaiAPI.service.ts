export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

const key = import.meta.env.VITE_AI_API_KEY;
const url = import.meta.env.VITE_AI_API_URL;
const model = import.meta.env.VITE_AI_MODEL;

export const requestAIStream = async (
  messages: ChatMessage[],
  onChunk: (text: string) => void,
  onComplete: (fullText: string) => void,
) => {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model,
      stream: true,
      messages,
    }),
  });

  const reader = res.body?.getReader();
  const decoder = new TextDecoder();
  let fullText = "";
  let leftover = "";

  while (true) {
    const { done, value } = await reader!.read();
    if (done) {
      onComplete(fullText);
      break;
    }

    const raw = leftover + decoder.decode(value);
    const lines = raw.split("\n");
    leftover = lines.pop() || "";

    for (const line in lines) {
      const clean = line.replace("data: ", "").trim();
      if (!clean || clean === "[DONE]") continue;

      try {
        const json = JSON.parse(clean);
        const token = json?.choices[0].delta?.content || "";
        if (token) {
          fullText += token;
          onChunk(token);
        }
      } catch (e) {
        console.log(e);
      }
    }
  }
};
