import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { apiGeneral } from "./urls";

const COLORS = ["#ffd75e", "#ffc2b0", "#c4b5ff", "#b5d9ff", "#a9e5c6"];

// The same id always gets the same colour
export const colorFor = (id = "") =>
  COLORS[[...String(id)].reduce((sum, c) => sum + c.charCodeAt(0), 0) % COLORS.length];

export const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .map((word) => word[0]?.toUpperCase())
    .join("")
    .slice(0, 2);

export const memberCount = (pod) =>
  pod.members?.length === 1 ? "Just you" : `${pod.members?.length ?? 0} members`;

// pods is null until the first load finishes
export function useUserPods(userId) {
  const [pods, setPods] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const res = await axios.get(`${apiGeneral.userPods}${userId}`);
      setPods(res.data);
    } catch (error) {
      // The API answers 404 when someone has no pods yet
      if (error.response?.status === 404) {
        setPods([]);
      } else {
        console.error("Error fetching pods:", error);
        setFailed(true);
      }
    }
  }, [userId]);

  useEffect(() => {
    if (userId) load();
  }, [userId, load]);

  return { pods, failed, load };
}
