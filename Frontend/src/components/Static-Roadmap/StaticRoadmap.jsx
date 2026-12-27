import React, { useEffect, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { askForJSON } from "../../utils/askAI";
import { plainStep, splitPhase, splitStep } from "../../utils/roadmaps";
import { Loading } from "../dashboard/States";
import { generalPlan } from "./generalPlan";
import "../ui.css";

const promptFor = (topic, field) => `Plan how a beginner of any age could learn "${topic}"${
  field ? ` (part of ${field})` : ""
}, for interest or for work.
Use plain language and give 3 or 4 phases with 3 to 5 practical steps each. Answer in this JSON shape:
{"overview": "one or two sentences", "phases": [{"phaseName": "Beginner: Short name (0-3 months)", "description": "one sentence", "actionableSteps": ["**Short name**: what to do"]}]}`;

// A sample roadmap for one topic. Nothing here is saved; the form makes the personal one.
const Sample = ({ topic, field }) => {
  const [sample, setSample] = useState(null);

  useEffect(() => {
    let current = true;
    window.scrollTo(0, 0);
    askForJSON(promptFor(topic, field))
      .then((answer) => {
        if (!Array.isArray(answer.phases) || !answer.phases.length) {
          throw new Error("No phases in the answer");
        }
        return answer;
      })
      .catch((error) => {
        console.error("Error fetching sample roadmap:", error);
        return generalPlan(topic, field);
      })
      .then((plan) => current && setSample(plan));
    return () => {
      current = false;
    };
  }, [topic, field]);

  const create = (
    <Link
      to="/form"
      state={{ interest: field && field !== topic ? `${topic} (${field})` : topic }}
      className="lp-btn lp-btn-main"
    >
      Create my roadmap <ArrowRight size={18} aria-hidden="true" />
    </Link>
  );

  return (
    <>
      <h1 className="mt-2 text-3xl font-bold [overflow-wrap:anywhere] sm:text-4xl">{topic}</h1>
      <div className="mt-4">
        {!sample ? (
          <Loading label="Planning a sample roadmap" className="h-72" />
        ) : (
          <>
            <p className="max-w-2xl text-lg text-[var(--muted)]">
              {sample.general
                ? "Here’s a simple plan that works for almost any topic."
                : plainStep(sample.overview)}
            </p>
            <ol className="mt-8">
              {sample.phases.map((phase, i) => {
                const { level, name, length } = splitPhase(phase.phaseName);
                return (
                  <li key={i} className="group grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4">
                    <div className="flex flex-col items-center">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--sun)] text-lg font-bold">
                        {i + 1}
                      </span>
                      <span className="w-0.5 flex-1 bg-[var(--line)] group-last:hidden" />
                    </div>
                    <div className="pb-9 pt-1.5">
                      <h2 className="text-xl font-bold [overflow-wrap:anywhere] sm:text-2xl">{name}</h2>
                      <p className="text-sm text-[var(--muted)]">
                        {[level, length].filter(Boolean).join(", ")}
                      </p>
                      {phase.description && <p className="mt-2">{plainStep(phase.description)}</p>}
                      <ul className="mt-3 divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-white">
                        {(phase.actionableSteps ?? []).map((step, s) => {
                          const { name: title, detail } = splitStep(step);
                          return (
                            <li key={s} className="px-4 py-3 [overflow-wrap:anywhere]">
                              <span className={detail ? "font-semibold" : ""}>{title}</span>
                              {detail && <span className="block text-[var(--muted)]">{detail}</span>}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
      <div className="mt-6 rounded-xl bg-[var(--mint)] p-6">
        <h2 className="text-xl font-bold">Make it yours</h2>
        <p className="mb-5 mt-1 max-w-lg text-[var(--muted)]">
          This is only a sample. Get a roadmap written for you, to fit your
          level and free time, with courses, quizzes and saved progress.
        </p>
        {create}
      </div>
    </>
  );
};

const StaticRoadmap = () => {
  const [params] = useSearchParams();
  const topic = params.get("topic")?.trim();
  const field = params.get("field")?.trim();

  if (!localStorage.getItem("userId")) return <Navigate to="/" replace />;
  if (!topic) return <Navigate to="/roadmap-list" replace />;

  return (
    <div className="ui -m-5 app-page bg-[#f5faf7] px-4 pb-28 pt-8 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          to={field ? `/roadmap-list?field=${encodeURIComponent(field)}` : "/roadmap-list"}
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--violet)] hover:underline"
        >
          <ArrowLeft size={18} aria-hidden="true" /> {field || "All fields"}
        </Link>
        <Sample key={`${field}/${topic}`} topic={topic} field={field} />
      </div>
    </div>
  );
};

export default StaticRoadmap;
