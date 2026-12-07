import "./chatUI.css";
import { memo, useEffect, useRef, useState } from "react";
import { config } from "../interface/Iapi";
import { Makestreamrequest } from "../agent.service";
import { db, type IDBMessage } from "../../db/chat.db";

export const Chat = ({ msgList,send }) => {
  const [response, setresponse] = useState<IDBMessage>(config.message.empty);

  const generateref = useRef<HTMLTextAreaElement>(null);
  const sendmsg = (value: string | undefined) => {
    if (!value) return;
    const message: IDBMessage = {
      role: "user",
      content: value,
      reasoning_content: "",
      created: Date.now(),
    };
    send(message);
    generateref.current!.value = "";
  };

  return (
    <>
      <div className="chat">
        <Messages msgs={msgList} />
        <Message msg={response} />
      </div>
      <div className="msgbox">
        <textarea
          ref={generateref}
          placeholder="enter prompt"
          onKeyDown={(e) => {
            if (e.key == "Enter") {
              e.preventDefault();
              sendmsg(generateref.current?.value);
            }
          }}
        />
        <button onClick={(e) => sendmsg(generateref.current?.value)}>
          send
        </button>
      </div>
    </>
  );
};

const Messages = ({ msgs }: { msgs: Array<IDBMessage> }) => {
  return (
    <div className="msg-list">
      {msgs.map((msg, index) => (
        <Message key={msg.id ?? index} msg={msg} />
      ))}
    </div>
  );
};

const Message = memo(({ msg }: { msg: IDBMessage }) => {
  return (
    <div className="msg">
      <div className="role">
        {msg.role} &nbsp;<span>{new Date(msg.created).toLocaleString()}</span>
      </div>
      <div className="reasoning-content">{msg.reasoning_content}</div>
      <div className="content">{msg.content}</div>
    </div>
  );
});
