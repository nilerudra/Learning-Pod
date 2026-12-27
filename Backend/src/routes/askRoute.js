import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { AI_MODEL } from "../utils/aiModel.js";

const router = express.Router();

// The instructions stay on the server, so visitors can't replace them
const MODES = {
  chat: {
    systemInstruction:
      "You are the helper inside Learning Pod, a free learning site for people of every age and background. " +
      "Answer in plain, friendly language, keep it short unless asked for more, and use everyday examples.",
  },
  json: {
    systemInstruction: "Reply with valid JSON only.",
    generationConfig: { responseMimeType: "application/json" },
  },
};

const MAX_MESSAGES = 40;
const MAX_CHARACTERS = 30000;

// Anyone can reach this address, so limit how much of the AI quota one visitor can use
const LIMIT = 20;
const WINDOW_MS = 60 * 1000;
const visits = new Map(); // ip -> { count, resetAt }

const limitVisits = (req, res, next) => {
  const now = Date.now();
  if (visits.size > 5000) {
    for (const [ip, visit] of visits) if (visit.resetAt <= now) visits.delete(ip);
  }
  let visit = visits.get(req.ip);
  if (!visit || visit.resetAt <= now) {
    visit = { count: 0, resetAt: now + WINDOW_MS };
    visits.set(req.ip, visit);
  }
  visit.count += 1;
  if (visit.count > LIMIT) {
    return res.status(429).json({ error: "Too many questions. Please wait a minute." });
  }
  next();
};

const isValid = (messages) =>
  Array.isArray(messages) &&
  messages.length > 0 &&
  messages.length <= MAX_MESSAGES &&
  messages.every((m) => ["user", "ai"].includes(m?.from) && typeof m.text === "string" && m.text.trim()) &&
  messages.at(-1).from === "user" &&
  messages.reduce((sum, m) => sum + m.text.length, 0) <= MAX_CHARACTERS;

// Body: { mode: "chat" | "json", messages: [{ from: "user" | "ai", text }] }, oldest first
router.post("/", limitVisits, async (req, res) => {
  const { mode = "chat", messages } = req.body ?? {};
  if (!Object.hasOwn(MODES, mode) || !isValid(messages)) {
    return res.status(400).json({ error: "Invalid question" });
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GOOGLEAPI_KEY);
    const model = genAI.getGenerativeModel({ model: AI_MODEL, ...MODES[mode] });
    const result = await model.generateContent({
      contents: messages.map(({ from, text }) => ({
        role: from === "user" ? "user" : "model",
        parts: [{ text }],
      })),
    });
    const text = result.response.text();
    if (!text) throw new Error("The AI sent an empty answer");
    res.json({ text });
  } catch (error) {
    console.error("Error asking the AI:", error.message);
    res.status(502).json({ error: "The AI isn't available right now" });
  }
});

export default router;
