require("dotenv").config();

// The Gemini model every AI feature uses. Google retires models over time:
// set GEMINI_MODEL to switch without changing the code.
const AI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

module.exports = { AI_MODEL };
