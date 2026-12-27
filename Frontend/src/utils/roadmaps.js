import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { apiGeneral } from "./urls";

// The API counts finished quizzes as topics too, so cap the share at 100%
export const share = (done, total) => (total ? Math.min(1, done / total) : 0);
export const percent = (value) => `${Math.round(value * 100)}%`;
export const roadmapShare = (roadmap) => share(roadmap.completedTopics, roadmap.totalTopics);

export const createdOn = (roadmap) =>
  `Created ${new Date(roadmap.createdAt).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;

// Steps are written by AI and often look like "**Short name:** longer text"
export const plainStep = (step = "") => step.replace(/\*\*/g, "").trim();
export const splitStep = (step = "") => {
  const [, name, detail] = step.match(/^\s*\*\*(.+?):?\s*\*\*\s*:?\s*([\s\S]*)$/) ?? [];
  return name ? { name: name.trim(), detail: plainStep(detail) } : { name: plainStep(step), detail: "" };
};
export const stepName = (step) => splitStep(step).name;

// "Beginner: Baking basics (3 months)" -> level, name, length
export const splitPhase = (phaseName = "") => {
  const [, level, name, length] =
    phaseName.match(/^([^:(]+):\s*(.+?)\s*(?:\(([^()]*)\))?\s*$/) ?? [];
  return name ? { level, name, length } : { level: "", name: phaseName, length: "" };
};

export const phaseShare = (phase) =>
  share(phase.completedSteps?.length ?? 0, phase.actionableSteps?.length ?? 0);

// roadmaps is null until the first load finishes; newest first
export function useUserRoadmaps(userId) {
  const [roadmaps, setRoadmaps] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const res = await axios.get(`${apiGeneral.getAllRoadmaps}${userId}`);
      setRoadmaps(res.data.formattedRoadmaps ?? []);
    } catch (error) {
      console.error("Error fetching roadmaps:", error);
      setFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) load();
  }, [userId, load]);

  return { roadmaps, failed, load };
}
