import type { IDBMessage } from "../../db/chat.db";

export interface Iapiresponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{ index: number; delta: Imessage }>;
}

export type Irole =
  | `system`
  | `user`
  | `assistant`
  | `tool`
  | `function`
  | `developer`;

export interface Imessage {
  role: Irole;
  content: string;
  reasoning_content: string;
}

export const config = {
  message: {
    empty: {
      role: "assistant",
      content: "...",
      reasoning_content: "...",
      created: Date.now(),
    } as IDBMessage,
  },
  response: {
    empty: {
      id: "test",
      object: "chat.completion.chunk",
      created: 1790009116,
      model: "agnes-2.5-flash",
      choices: [
        {
          index: 0,
          delta: {
            role: "assistant",
            content: "...",
            reasoning_content: "...",
          },
        },
      ],
    } as Iapiresponse,
  },
};

//response interface
const data = {
  id: "a5674f3eb5774601bc9b508f71de3b40",
  object: "chat.completion.chunk",
  created: 1790009116,
  model: "agnes-2.5-flash",
  choices: [{ index: 0, delta: { role: "assistant", content: "" } }],
};
