import React, { useId } from "react";

// The logo as a progress picture: each pea is a phase and fills as it is completed.
const PEAS = [
  [17.5, 33.5, 4.5],
  [30.5, 32, 6.5],
  [47.5, 29.5, 9],
];

const PodProgress = ({ phases, className = "" }) => {
  const id = useId();
  return (
    <svg viewBox="4 2 55 55" className={className} aria-hidden="true">
      <g transform="rotate(-35 32 32)">
        <path d="M1 35C12 20 32 11 47 12.5 60 14 65 25 61.5 36 57 51 20 52 1 35Z" fill="#6540e8" />
        {PEAS.map(([x, y, r], i) => (
          <g key={x}>
            <clipPath id={`${id}-${i}`}>
              <circle cx={x} cy={y} r={r} />
            </clipPath>
            <circle cx={x} cy={y} r={r} fill="#8a6cf2" />
            <rect
              x={x - r}
              y={y - r}
              width={2 * r * (phases[i] ?? 0)}
              height={2 * r}
              fill="#ffd75e"
              clipPath={`url(#${id}-${i})`}
            />
          </g>
        ))}
      </g>
    </svg>
  );
};

export default PodProgress;
