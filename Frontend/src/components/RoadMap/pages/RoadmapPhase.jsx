import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, Check, ChevronDown, ExternalLink, Trophy, Users } from "lucide-react";
import { percent, phaseShare, plainStep, splitPhase, splitStep } from "../../../utils/roadmaps";

export const Course = ({ course }) => {
  const details = [course.platform, course.duration, course.price].filter(Boolean).map(plainStep);
  const body = (
    <>
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <span className="block font-semibold">{plainStep(course.title)}</span>
        {details.map((detail, i) => (
          <span key={i} className="block text-sm text-[var(--muted)]">
            {detail}
          </span>
        ))}
      </span>
      <ExternalLink size={17} className="mt-1 shrink-0 text-[var(--violet)]" aria-label="Opens in a new tab" />
    </>
  );
  // Links are written by AI, so only follow real web addresses
  return /^https?:\/\//.test(course.link) ? (
    <a
      href={course.link}
      target="_blank"
      rel="noreferrer"
      className="flex gap-3 py-3.5 hover:text-[var(--violet)]"
    >
      {body}
    </a>
  ) : (
    <div className="py-3.5">{body.props.children[0]}</div>
  );
};

const RoadmapPhase = ({ phase, index, roadmapId, startOpen, onToggle }) => {
  const { level, name, length } = splitPhase(phase.phaseName);
  const steps = phase.actionableSteps ?? [];
  const done = phase.completedSteps ?? [];
  const courses = phase.recommendedCourses ?? [];
  const progress = phaseShare(phase);
  const finished = progress === 1;

  return (
    <details
      id={`phase-${index}`}
      open={startOpen}
      className="group scroll-mt-20 rounded-xl border border-[var(--line)] bg-white"
    >
      <summary className="flex cursor-pointer list-none items-center gap-4 rounded-xl p-5 hover:bg-[#f5faf7] sm:p-6 [&::-webkit-details-marker]:hidden">
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg font-bold ${
            finished ? "bg-[var(--sun)]" : "bg-[var(--violet-pale)] text-[var(--violet)]"
          }`}
        >
          {finished ? <Check size={22} aria-label="Finished" /> : index + 1}
        </span>
        <span className="min-w-0 flex-1">
          <h2 className="text-xl font-bold leading-snug [overflow-wrap:anywhere] sm:text-2xl">{name}</h2>
          <span className="mt-0.5 block text-sm text-[var(--muted)]">
            {[level, length].filter(Boolean).join(", ")}
          </span>
        </span>
        <span className="shrink-0 text-right font-semibold tabular-nums">
          {done.length}/{steps.length}
          <span className="sr-only"> steps done</span>
        </span>
        <ChevronDown
          size={21}
          className="shrink-0 transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="px-5 pb-6 sm:px-6">
        <div className="h-2 overflow-hidden rounded-full bg-[var(--mint)]">
          <div
            className="h-full rounded-full bg-[var(--green)] transition-[width] duration-300"
            style={{ width: percent(progress) }}
          />
        </div>
        <p className="mt-5 max-w-3xl text-[var(--muted)]">{plainStep(phase.description)}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to={`/learn/${index}?roadmap=${roadmapId}`}
            className="lp-btn lp-btn-main"
          >
            <BookOpen size={18} aria-hidden="true" /> Start learning
          </Link>
          <Link to="/create-pod" state={{ name }} className="lp-btn lp-btn-quiet">
            <Users size={18} aria-hidden="true" /> Learn it with a pod
          </Link>
        </div>

        <div className="mt-7 grid gap-8 min-[72rem]:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0">
            <h3 className="text-lg font-bold">Steps</h3>
            <ul className="mt-2 space-y-2">
              {steps.map((step, i) => {
                const { name: title, detail } = splitStep(step);
                return (
                  <li key={i}>
                    <label className="flex cursor-pointer gap-3.5 rounded-lg border border-[var(--line)] p-3.5 transition-colors hover:border-[var(--violet)] has-[:checked]:border-transparent has-[:checked]:bg-[var(--mint)]">
                      <input
                        type="checkbox"
                        checked={done.includes(i)}
                        onChange={() => onToggle(index, i)}
                        className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--green)]"
                      />
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        <span className={detail ? "font-semibold" : ""}>{title}</span>
                        {detail && <span className="block text-[var(--muted)]">{detail}</span>}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            {finished ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[var(--sun-pale)] p-4">
                <p className="font-semibold">All steps done. See what you remember.</p>
                <Link to={`/quiz/${index}?roadmap=${roadmapId}`} className="lp-btn lp-btn-main">
                  <Trophy size={18} aria-hidden="true" /> Take the quiz
                </Link>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[var(--muted)]">Tick every step to unlock the quiz.</p>
            )}
          </div>

          <div className="min-w-0">
            {courses.length > 0 && (
              <>
                <h3 className="text-lg font-bold">Courses to try</h3>
                <ul className="divide-y divide-[var(--line)]">
                  {courses.map((course, i) => (
                    <li key={i}>
                      <Course course={course} />
                    </li>
                  ))}
                </ul>
              </>
            )}
            {phase.industryTrends && (
              <div className="mt-5 rounded-lg bg-[var(--sky)] p-4">
                <h3 className="font-bold">Good to know</h3>
                <p className="mt-1 text-sm">{plainStep(phase.industryTrends)}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </details>
  );
};

export default RoadmapPhase;
