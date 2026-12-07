import type { IDBMessage } from "../db/chat.db";
import {
  config,
  type Iapiresponse,
  type Imessage,
  type Irole,
} from "./interface/Iapi";

const key = import.meta.env.VITE_AI_API_KEY;
const url = import.meta.env.VITE_AI_API_URL;
const model = import.meta.env.VITE_AI_MODEL;

export const Makerequest = (prompt: string) => {
  return fetch(url, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model,
      messages: [{ role: "user", content: prompt }],
    }),
  });
};

export const Makestreamrequest = async (
  context: Array<Imessage>,
  onchunk: (data: IDBMessage) => void,
  complete: (data: IDBMessage) => void,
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
      messages: context.map((e) => ({ role: e.role, content: e.content })),
    }),
  });

  const decoder = new TextDecoder();
  const reader = res.body?.getReader();
  let parsedmessage: IDBMessage = {
    ...config.message.empty,
    created: Date.now(),
    content: "",
    reasoning_content: "",
  };

  let leftover = "";

  const stream = async () => {
    console.log("streaming...");

    const { done, value } = await reader!.read();

    if (done) return complete(parsedmessage);

    const text = leftover + (decoder.decode(value) || "");

    const lines = text.split("\n");

    leftover = lines.pop()!;

    for (let line of lines) {
      line = line.replace("data: ", "");
      while (line.startsWith("\n\n")) line.replace("\n\n", "");
      if (!line || line === "[DONE]") continue;
      try {
        const d: Iapiresponse = JSON.parse(line);
        parsedmessage = {
          // id: d.id,
          created: d.created,
          role: d.choices[0].delta.role || parsedmessage.role,
          content: parsedmessage.content + (d.choices[0].delta.content || ""),
          reasoning_content:
            parsedmessage.reasoning_content +
            (d.choices[0].delta.reasoning_content || ""),
        };
        onchunk(parsedmessage);
      } catch (e) {
        console.log(line, e);
      }
    }
    requestAnimationFrame(stream);
  };
  stream();
};

const updateobject = (source: any, target: any) => {
  for (let key in source) {
    const val = source[key];
    if (!val) continue;
    if (val && typeof val === "object") {
      target[key] ??= {};
      updateobject(source[key], target[key]);
    } else {
      target[key] ??= "";
      target[key] += val;
    }
  }
};
