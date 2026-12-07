import "./chatUI.css";
import { useEffect, useRef, useState } from "react";
import { config } from "../interface/Iapi";
import { Makestreamrequest } from "../agent.service";
import { db, type IDBMessage } from "../../db/chat.db";

export const ChatMain = () => {
  const [response, setresponse] = useState<IDBMessage>(config.message.empty);

  const [msglist, setmsglist] = useState<Array<IDBMessage>>([]);

  useEffect(() => {
    db.messages.toArray().then(setmsglist);
  }, []);

  useEffect(() => {
    if (msglist.at(-1)?.role === "user")
      Makestreamrequest(
        msglist,
        (message) => {
          setresponse(message);
        },
        (message) => {
          setmsglist((list) => {
            setresponse(config.message.empty);
            if (list.length) list.at(-1)!.reasoning_content = "";
            db.messages.add(message);
            return [...list, message];
          });
        },
      );
  }, [msglist]);

  const generateref = useRef<HTMLTextAreaElement>(null);
  const sendmsg = (value: string | undefined) => {
    if (!value) return;
    const message: IDBMessage = {
      role: "user",
      content: value,
      reasoning_content: "",
      created: Date.now(),
    };
    db.messages.add(message);
    setmsglist((e) => [...e, message]);
    generateref.current!.value = "";
  };

  return (
    <>
      <div className="chat">
        <Messages msgs={msglist} />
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

const Message = ({ msg }: { msg: IDBMessage }) => {
  return (
    <div className="msg">
      <div className="role">
        {msg.role} &nbsp;<span>{Date(msg.created)}</span>
      </div>
      <div className="reasoning-content">{msg.reasoning_content}</div>
      <div className="content">{msg.content}</div>
    </div>
  );
};
