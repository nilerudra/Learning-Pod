import React from "react";

export const Loading = ({ label, className = "" }) => (
  <div
    role="status"
    className={`grid animate-pulse place-items-center rounded-xl bg-[var(--mint)] p-6 text-center text-[var(--muted)] ${className}`}
  >
    <p>{label}…</p>
  </div>
);

export const LoadError = ({ what, onRetry }) => (
  <div role="alert" className="rounded-xl bg-[#ffe6df] p-6">
    <p className="font-semibold">We couldn’t load {what}.</p>
    <p className="mt-1">Check your connection and try again.</p>
    <button type="button" onClick={onRetry} className="lp-btn lp-btn-quiet mt-4">
      Try again
    </button>
  </div>
);
