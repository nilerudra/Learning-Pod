import axios from "axios";
import { askForJSON } from "./askAI";
import { domain } from "./domain";
import { plainStep, splitStep } from "./roadmaps";
import { apiGeneral } from "./urls";

const shuffle = (list) => {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
};

const promptFor = (roadmap, phase) => `Write a quiz for someone learning this:
Goal: ${roadmap.title}
Phase: ${phase.phaseName}
About it: ${phase.description}
Steps they finished:
${(phase.actionableSteps ?? []).map((step) => `- ${plainStep(step)}`).join("\n")}

Ask only about this subject. Match the difficulty to the phase, and use plain words.
Return JSON in exactly this shape:
{"questions":[{"question":"...","options":["...","...","...","..."],"answer":"the correct option, word for word","why":"one short sentence explaining the answer"}],"practice":["..."]}
"questions" has 10 items with 4 different options each and only one correct.
"practice" has 10 open questions to answer in your own words.`;

const isValid = (q) =>
  typeof q?.question === "string" &&
  Array.isArray(q.options) &&
  new Set(q.options).size === 4 &&
  q.options.includes(q.answer);

async function writeQuiz(roadmap, phase) {
  const data = await askForJSON(promptFor(roadmap, phase));
  const questions = (data.questions ?? []).filter(isValid).slice(0, 10);
  if (questions.length < 5) throw new Error("The quiz has too few usable questions");
  return {
    questions: questions.map((q) => ({ ...q, options: shuffle(q.options) })),
    practice: (data.practice ?? []).filter((q) => typeof q === "string"),
  };
}

// Used when the AI isn't available: match each description to its step.
// Returns null if the roadmap has too little to ask about.
export function quizFromSteps(roadmap, phase) {
  const names = [
    ...new Set(
      roadmap.phases.flatMap((p) => (p.actionableSteps ?? []).map((step) => splitStep(step).name))
    ),
  ];
  const steps = (phase.actionableSteps ?? []).map(splitStep).filter((step) => step.detail);
  if (names.length < 4 || steps.length < 2) return null;

  return {
    simple: true,
    questions: shuffle(steps)
      .slice(0, 10)
      .map(({ name, detail }) => ({
        question: "Which step is this?",
        quote: detail,
        options: shuffle([name, ...shuffle(names.filter((n) => n !== name)).slice(0, 3)]),
        answer: name,
      })),
    practice: steps.map(({ name }) => `Explain “${name}” in your own words, with an example.`),
  };
}

export async function loadQuiz(roadmap, phase) {
  try {
    return await writeQuiz(roadmap, phase);
  } catch (error) {
    console.error("Error writing quiz:", error);
    return quizFromSteps(roadmap, phase);
  }
}

// The API replaces a phase's ticks each time, so send back the ones it has now
export async function saveQuizDone(roadmapId, index) {
  const { data } = await axios.get(`${apiGeneral.getRoadmapData}/${roadmapId}`);
  await axios.post(`${domain}/api/roadmap/progress/${roadmapId}`, {
    phaseIndex: index,
    completedSteps: data.roadmap.phases[index].completedSteps ?? [],
    quizCompleted: true,
  });
}
