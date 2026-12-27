import React from "react";

// A pod with three growing peas: a group learning together,
// moving from beginner to expert. Keep in step with public/logo.svg.
const Logo = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="4 2 55 55" aria-hidden="true" className="shrink-0">
    <g transform="rotate(-35 32 32)">
      <path d="M1 35C12 20 32 11 47 12.5 60 14 65 25 61.5 36 57 51 20 52 1 35Z" fill="#6540e8" />
      <g fill="#ffd75e">
        <circle cx="17.5" cy="33.5" r="4.5" />
        <circle cx="30.5" cy="32" r="6.5" />
        <circle cx="47.5" cy="29.5" r="9" />
      </g>
    </g>
  </svg>
);

export default Logo;
