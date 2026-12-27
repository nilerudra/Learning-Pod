import axios from "axios";
import { domain } from "./domain";
import { splitStep } from "./roadmaps";

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("Error saving on this device:", error);
    return false;
  }
};

const keyFor = (kind, roadmapId, index) =>
  `${kind}:${localStorage.getItem("userId")}:${roadmapId}:${index}`;

// What the learner has read (part titles) and their notes, kept on this device
export const getStudy = (roadmapId, index) => ({
  read: [],
  notes: "",
  ...read(keyFor("study", roadmapId, index)),
});
export const saveStudy = (roadmapId, index, study) =>
  write(keyFor("study", roadmapId, index), study);

const cleanTitle = (heading) =>
  heading
    .replace(/^#+\s*/, "")
    .replace(/[*[\]]/g, "")
    .replace(/^(topic\s*)?\d+\s*[.:)]\s*/i, "")
    .trim();

// Cuts the AI's long text into an introduction and one part per topic
export function splitLesson(content) {
  const topicLevel = /^### /m.test(content) ? "### " : "## ";
  const parts = [{ title: "Introduction", lines: [] }];
  let inCode = false;

  for (const line of content.replace(/\r/g, "").split("\n")) {
    if (line.trim().startsWith("```")) inCode = !inCode;
    if (!inCode) {
      if (/^#+ .*recommended courses/i.test(line)) break; // shown separately
      if (/^# /.test(line) || /^## .*topics covered/i.test(line)) continue;
      if (line.startsWith(topicLevel) || (parts.length > 1 && line.startsWith("## "))) {
        parts.push({ title: cleanTitle(line), lines: [] });
        continue;
      }
      // "**Key Concepts**:" starts a paragraph of its own
      if (line.startsWith("**")) parts.at(-1).lines.push("");
    }
    parts.at(-1).lines.push(line);
  }

  return parts
    .map(({ title, lines }) => ({ title, text: lines.join("\n").trim() }))
    .filter((part) => part.text);
}

// Used when the server can't write a lesson: the steps already in the roadmap
export const outlineOf = (phase) =>
  (phase.actionableSteps ?? []).map((step) => {
    const { name, detail } = splitStep(step);
    return detail ? { title: name, text: detail } : { title: name, text: "" };
  });

const requests = new Map();

// Writing a lesson is slow, so each one is kept on this device after the first time
export function loadLesson(roadmapId, index, phase) {
  const key = keyFor("lesson", roadmapId, index);
  const saved = read(key);
  if (saved) return Promise.resolve(saved);

  if (!requests.has(key)) {
    const request = axios
      .get(`${domain}/api/learning-content/${index}`, {
        params: { phaseName: phase.phaseName, userId: localStorage.getItem("userId") },
        timeout: 120000,
      })
      .then(({ data }) => {
        const lesson = { parts: splitLesson(data.content ?? ""), courses: data.courses ?? [] };
        if (!lesson.parts.length) throw new Error("The lesson is empty");
        write(key, lesson);
        return lesson;
      })
      .finally(() => requests.delete(key));
    requests.set(key, request);
  }
  return requests.get(key);
}
