// src/components/ChatBox.jsx
import React, { useState } from "react";
import axios from "../Config/asiox"; // તમારા axios instance path

export default function ChatBox({ projectId }) {
  const [messages, setMessages] = useState([
    { id: "syst-1", role: "system", content: "You are a helpful assistant for this project." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;
    // add user message locally
    const userMsg = { id: `u-${Date.now()}`, role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      // Prepare messages in format OpenAI expects (role/content)
      const apiMessages = newMessages.map((m) => ({ role: m.role, content: m.content }));

      // optional: include project context as system message
      // apiMessages.unshift({ role: 'system', content: `ProjectId: ${projectId}` });

      const res = await axios.post("/api/chat", { messages: apiMessages });
      const replyText = res.data?.reply || "No response";

      const aiMsg = { id: `a-${Date.now()}`, role: "assistant", content: replyText };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error("Chat send error:", err.response?.data || err.message);
      const errMsg = { id: `e-${Date.now()}`, role: "assistant", content: "Sorry, something went wrong." };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="border rounded p-3 bg-white h-[400px] overflow-y-auto mb-3">
        {messages.map((m) => (
          <div key={m.id} className={`mb-3 ${m.role === "user" ? "text-right" : "text-left"}`}>
            <div className={`inline-block p-2 rounded ${m.role === "user" ? "bg-amber-100" : "bg-gray-100"}`}>
              <div className="text-sm">{m.content}</div>
            </div>
          </div>
        ))}
        {loading && <div className="text-sm text-gray-500">AI is typing...</div>}
      </div>

      <div className="flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Type your message and press Enter"
          className="flex-1 border rounded p-2"
          rows={2}
        />
        <button onClick={sendMessage} disabled={loading} className="px-4 py-2 bg-amber-500 text-white rounded">
          Send
        </button>
      </div>
    </div>
  );
}
