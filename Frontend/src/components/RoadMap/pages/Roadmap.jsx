import React, { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowDown, ArrowLeft } from "lucide-react";
import { apiGeneral } from "../../../utils/urls";
import { domain } from "../../../utils/domain";
import {
  percent,
  phaseShare,
  plainStep,
  share,
  stepName,
  useUserRoadmaps,
} from "../../../utils/roadmaps";
import PodProgress from "../../dashboard/PodProgress";
import { LoadError, Loading } from "../../dashboard/States";
import RoadmapPhase from "./RoadmapPhase";
import "../../ui.css";

const Page = ({ children }) => (
  // -m-5 cancels the padding of .content so the background fills the page
  <div className="ui -m-5 app-page bg-[#f5faf7] px-4 pb-28 pt-8 sm:px-8">
    <div className="mx-auto max-w-6xl">
      <Link
        to="/career-path"
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--violet)] hover:underline"
      >
        <ArrowLeft size={18} aria-hidden="true" /> My roadmaps
      </Link>
      <div className="mt-2">{children}</div>
    </div>
  </div>
);

// /roadmap without an id opens the newest one, for example right after creating it
const NewestRoadmap = ({ userId }) => {
  const { state } = useLocation();
  const { roadmaps, failed, load } = useUserRoadmaps(userId);

  if (failed) return <Page><LoadError what="your roadmap" onRetry={load} /></Page>;
  if (!roadmaps) return <Page><Loading label="Opening your roadmap" className="h-72" /></Page>;
  if (roadmaps.length === 0) return <Navigate to="/career-path" replace />;
  return <Navigate to={`/roadmap/${roadmaps[0].id}`} state={state} replace />;
};

const Tip = ({ title, text }) =>
  text ? (
    <div>
      <h3 className="font-bold">{title}</h3>
      <p className="mt-1 text-[var(--muted)]">{plainStep(text)}</p>
    </div>
  ) : null;

const RoadmapView = ({ id }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [justCreated] = useState(Boolean(location.state?.created));
  const [roadmap, setRoadmap] = useState(null);
  const [failed, setFailed] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [openPhase, setOpenPhase] = useState(0);
  const phasesRef = useRef([]); // always the latest ticks, for saving
  const unsaved = useRef(new Set());
  const saving = useRef(false);

  // Show the "ready" message once, not again on refresh or when coming back
  useEffect(() => {
    if (location.state?.created) navigate(location.pathname, { replace: true, state: null });
  }, [location, navigate]);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await axios.get(`${apiGeneral.getRoadmapData}/${id}`);
      const phases = data.roadmap.phases ?? [];
      phasesRef.current = phases;
      // Open the phase the person is working on
      setOpenPhase(Math.max(0, phases.findIndex((phase) => phaseShare(phase) < 1)));
      setRoadmap({ ...data.roadmap, phases });
    } catch (error) {
      console.error("Error fetching roadmap:", error);
      setFailed(true);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const post = (index) =>
    axios.post(`${domain}/api/roadmap/progress/${id}`, {
      phaseIndex: index,
      completedSteps: phasesRef.current[index].completedSteps ?? [],
    });

  // Saves one phase at a time, so a slow request can't overwrite a newer one
  const save = async () => {
    if (saving.current) return;
    saving.current = true;
    let index;
    try {
      while (unsaved.current.size) {
        [index] = unsaved.current;
        unsaved.current.delete(index);
        await post(index);
      }
      setSaveFailed(false);
    } catch (error) {
      console.error("Error saving progress:", error);
      unsaved.current.add(index);
      setSaveFailed(true);
    } finally {
      saving.current = false;
    }
  };

  const toggle = (index, step) => {
    const phases = phasesRef.current.map((phase, i) => {
      if (i !== index) return phase;
      const done = phase.completedSteps ?? [];
      return {
        ...phase,
        completedSteps: done.includes(step) ? done.filter((s) => s !== step) : [...done, step],
      };
    });
    phasesRef.current = phases;
    setRoadmap((prev) => ({ ...prev, phases }));
    unsaved.current.add(index);
    save();
  };

  if (failed) return <Page><LoadError what="this roadmap" onRetry={load} /></Page>;
  if (!roadmap) return <Page><Loading label="Opening your roadmap" className="h-72" /></Page>;

  const { phases, additionalResources: more, challengesAndSolutions: hurdle } = roadmap;
  const total = phases.reduce((sum, phase) => sum + (phase.actionableSteps?.length ?? 0), 0);
  const done = phases.reduce((sum, phase) => sum + (phase.completedSteps?.length ?? 0), 0);
  const progress = share(done, total);
  const current = phases.findIndex((phase) => phaseShare(phase) < 1);
  const nextStep = phases[current]?.actionableSteps?.find(
    (_, i) => !phases[current].completedSteps?.includes(i)
  );

  const goToPhase = () => {
    const element = document.getElementById(`phase-${current}`);
    element.open = true;
    element.scrollIntoView();
  };

  return (
    <Page>
      {justCreated && (
        <p role="status" className="mb-5 rounded-lg bg-[var(--sun)] px-4 py-3 font-semibold">
          Your new roadmap is ready. Start with the first step below.
        </p>
      )}
      <div className="grid items-center gap-6 rounded-xl bg-[var(--mint)] p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold leading-tight [overflow-wrap:anywhere] sm:text-4xl">
            {roadmap.title}
          </h1>
          <p className="mt-3 max-w-2xl text-[var(--muted)]">{plainStep(roadmap.overview)}</p>
          <div className="mt-6 max-w-lg">
            <div className="flex justify-between gap-3 font-semibold">
              <span>
                {done} of {total} steps done
              </span>
              <span className="tabular-nums">{percent(progress)}</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-[var(--green)] transition-[width] duration-300"
                style={{ width: percent(progress) }}
              />
            </div>
          </div>
          {nextStep ? (
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button type="button" onClick={goToPhase} className="lp-btn lp-btn-main">
                {done === 0 ? "Go to first step" : "Go to next step"}
                <ArrowDown size={18} aria-hidden="true" />
              </button>
              <span className="font-semibold">{stepName(nextStep)}</span>
            </div>
          ) : (
            total > 0 && <p className="mt-6 text-lg font-semibold">You’ve finished every step. Well done!</p>
          )}
        </div>
        <PodProgress phases={phases.map(phaseShare)} className="hidden h-52 w-52 md:block" />
      </div>

      <div className="mt-6 space-y-4">
        {phases.map((phase, index) => (
          <RoadmapPhase
            key={index}
            phase={phase}
            index={index}
            roadmapId={id}
            startOpen={index === openPhase}
            onToggle={toggle}
          />
        ))}
      </div>

      {(more || hurdle) && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">Help along the way</h2>
          <div className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-2">
            <Tip title="Find a mentor" text={more?.mentorship} />
            <Tip title="Meet other learners" text={more?.communitySupport} />
            <Tip title="Look for work" text={more?.jobSearchStrategies} />
            <Tip
              title="If it gets hard"
              text={hurdle && [hurdle.challenge, hurdle.solution].filter(Boolean).join(" ")}
            />
          </div>
        </section>
      )}

      {saveFailed && (
        <div
          role="alert"
          className="fixed bottom-[calc(var(--shell-bottom)+1rem)] left-[calc(var(--shell-left)+1rem)] right-4 z-[980] mx-auto flex max-w-md items-center justify-between gap-3 rounded-lg bg-[#ffe6df] px-4 py-2 shadow-lg"
        >
          <p>Your latest ticks aren’t saved.</p>
          <button
            type="button"
            onClick={save}
            className="min-h-11 shrink-0 cursor-pointer font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}
    </Page>
  );
};

const Roadmap = () => {
  const { id } = useParams();
  const userId = localStorage.getItem("userId");

  if (!userId) return <Navigate to="/" replace />;
  return id ? <RoadmapView key={id} id={id} /> : <NewestRoadmap userId={userId} />;
};

export default Roadmap;
