import Dexie, { type EntityTable } from "dexie";
import type { Imessage } from "../components/interface/Iapi";

export interface IChatSession {
  id: number;
  title: string;
  createdAt: number;
}

export interface IDBMessage extends Imessage {
  id?: string;
  created: number;
}

export const db = new Dexie("MyChatApp") as Dexie & {
  messages: EntityTable<IDBMessage, "id">;
};

db.version(1).stores({
  messages: "++id, timestamp",
});
