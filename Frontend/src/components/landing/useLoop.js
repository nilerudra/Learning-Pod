import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

// false when the visitor's device asks for reduced motion
export const PlayingContext = createContext(true);

// Steps through frames 0..count-1 while the element is on screen.
// If motion is off before the scene ever played, it shows the last (finished) frame.
export function useLoop(count, ms) {
  const ref = useRef(null);
  const playing = useContext(PlayingContext);
  const inView = useInView(ref, { amount: 0.35 });
  const [frame, setFrame] = useState(null);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setInterval(() => setFrame((f) => ((f ?? 0) + 1) % count), ms);
    return () => clearInterval(timer);
  }, [playing, inView, count, ms]);

  return [ref, frame ?? (playing ? 0 : count - 1)];
}
