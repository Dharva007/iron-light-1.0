// Controller/chat.controller.js
import OpenAI from "openai";

export const chatController = async (req, res) => {
  try {
    // ensure env key present
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.error("OPENAI_API_KEY is not set in environment");
      return res.status(500).json({ error: "Server misconfiguration: missing OpenAI API key" });
    }

    const client = new OpenAI({ apiKey });

    const { messages } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages array required" });
    }

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
    });

    const reply = completion?.choices?.[0]?.message?.content ?? "";
    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Chat error:", err);
    return res.status(500).json({ error: err.message || "AI error" });
  }
};
