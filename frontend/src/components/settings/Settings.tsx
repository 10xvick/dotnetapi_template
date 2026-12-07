import "./settings.css";
import { useState } from "react";
import { db } from "../../db/chat.db";

export const Settings = () => {
  const [on, toggle] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          toggle((e) => !e);
        }}
      >
        settings
      </button>
      {on ? <UI /> : <></>}
    </>
  );
};

const UI = () => {
  const [key, setKey] = useState<string>(
    localStorage.getItem("ai-api-key") || import.meta.env.VITE_AI_API_KEY || "",
  );
  const clearhistory = () => {
    db.messages.clear();
  };
  return (
    <>
      <div className="settings-bar">
        <div>
          <input
            type="text"
            placeholder="Enter api key"
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
          <button>save</button>
        </div>
        <button onClick={clearhistory}>clear history</button>
      </div>
    </>
  );
};
