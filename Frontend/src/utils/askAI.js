// The only place the chatbot and the field pages talk to the AI service.
// TODO: call our own backend instead, so the API key never reaches the browser.
const URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const INSTRUCTIONS =
  "You are the helper inside Learning Pod, a free learning site for people of every age and background. " +
  "Answer in plain, friendly language, keep it short unless asked for more, and use everyday examples.";

// messages: [{ from: "user" | "ai", text }], oldest first, ending with a user message
export async function askAI(messages, instructions = INSTRUCTIONS) {
  const response = await fetch(URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": import.meta.env.VITE_GEMINI_API_KEY,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: instructions }] },
      contents: messages.map(({ from, text }) => ({
        role: from === "user" ? "user" : "model",
        parts: [{ text }],
      })),
    }),
  });
  if (!response.ok) throw new Error(`AI service answered ${response.status}`);

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("");
  if (!text) throw new Error("AI service sent an empty answer");
  return text;
}

const answers = new Map();

// Asks for JSON and remembers the answer until the page is reloaded
export function askForJSON(prompt) {
  if (!answers.has(prompt)) {
    const answer = askAI([{ from: "user", text: prompt }], "Reply with valid JSON only.").then(
      (text) => JSON.parse(text.match(/[[{][\s\S]*[\]}]/)?.[0])
    );
    answers.set(prompt, answer);
    // Forget failures, so trying again sends a new request
    answer.catch(() => answers.delete(prompt));
  }
  return answers.get(prompt);
}
