import axios from "axios";
import { domain } from "./domain";

// The server refuses longer conversations, so leave out the oldest turns
const recent = (messages) => {
  let kept = messages;
  const length = () => kept.reduce((sum, { text }) => sum + text.length, 0);
  while (kept.length > 2 && (kept.length > 39 || length() > 28000)) kept = kept.slice(2);
  return kept;
};

// The server holds the AI key and the instructions, so neither reaches the browser.
// messages: [{ from: "user" | "ai", text }], oldest first, ending with a user message
export async function askAI(messages, mode = "chat") {
  const { data } = await axios.post(
    `${domain}/api/ask`,
    { mode, messages: recent(messages).map(({ from, text }) => ({ from, text })) },
    { timeout: 120000 }
  );
  return data.text;
}

const answers = new Map();

// Asks for JSON and remembers the answer until the page is reloaded
export function askForJSON(prompt) {
  if (!answers.has(prompt)) {
    const answer = askAI([{ from: "user", text: prompt }], "json").then(
      (text) => JSON.parse(text.match(/[[{][\s\S]*[\]}]/)?.[0])
    );
    answers.set(prompt, answer);
    // Forget failures, so trying again sends a new request
    answer.catch(() => answers.delete(prompt));
  }
  return answers.get(prompt);
}
