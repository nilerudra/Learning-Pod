import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ArrowRight, Plus } from "lucide-react";
import { apiGeneral } from "../../utils/urls";
import {
  createdOn,
  percent,
  phaseShare,
  plainStep,
  roadmapShare,
  useUserRoadmaps,
} from "../../utils/roadmaps";
import PodProgress from "./PodProgress";
import { LoadError, Loading } from "./States";

const VISIBLE = 4;

const Continue = ({ roadmap }) => {
  const [phases, setPhases] = useState([]);

  useEffect(() => {
    let current = true;
    setPhases([]);
    axios
      .get(`${apiGeneral.getRoadmapData}/${roadmap.id}`)
      .then((res) => current && setPhases(res.data.roadmap?.phases ?? []))
      // The card still works without the "next step" detail
      .catch((error) => console.error("Error fetching roadmap details:", error));
    return () => {
      current = false;
    };
  }, [roadmap.id]);

  const progress = roadmapShare(roadmap);
  const phase = phases.find((p) => phaseShare(p) < 1);
  const nextStep = phase?.actionableSteps.find(
    (_, i) => !phase.completedSteps?.includes(i)
  );

  return (
    <article className="grid items-center gap-6 rounded-xl bg-[var(--mint)] p-6 sm:grid-cols-[1fr_auto] sm:p-8">
      <div className="min-w-0">
        <h2 className="text-2xl font-bold leading-tight sm:text-3xl">{roadmap.title}</h2>
        <div className="mt-4 flex max-w-md items-center gap-3">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-[var(--green)]" style={{ width: percent(progress) }} />
          </div>
          <span className="font-semibold tabular-nums">{percent(progress)}</span>
        </div>
        <div className="mt-5 min-h-12">
          {nextStep ? (
            <>
              <p className="text-sm text-[var(--muted)]">
                Next step, {phase.phaseName.split(":")[0].toLowerCase()} phase
              </p>
              <p className="text-lg font-semibold">{plainStep(nextStep)}</p>
            </>
          ) : (
            phases.length > 0 && (
              <p className="text-lg font-semibold">
                Every step is done. Look back over it, or start something new.
              </p>
            )
          )}
        </div>
        <Link to={`/roadmap/${roadmap.id}`} className="lp-btn lp-btn-main mt-5">
          {progress === 0 ? "Start this roadmap" : progress < 1 ? "Keep going" : "Open roadmap"}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <PodProgress phases={phases.map(phaseShare)} className="hidden h-52 w-52 sm:block" />
    </article>
  );
};

const RoadmapSection = ({ userId }) => {
  const { roadmaps, failed, load } = useUserRoadmaps(userId);
  const [showAll, setShowAll] = useState(false);

  if (failed) return <LoadError what="your roadmaps" onRetry={load} />;
  if (!roadmaps) return <Loading label="Loading your roadmaps" className="h-72" />;

  if (roadmaps.length === 0) {
    return (
      <article className="grid items-center gap-6 rounded-xl bg-[var(--mint)] p-6 sm:grid-cols-[1fr_auto] sm:p-8">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">What do you want to learn?</h2>
          <p className="mt-3 max-w-md text-[var(--muted)]">
            Answer six short steps and get a roadmap made for you, from your
            first lesson to expert.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/form" className="lp-btn lp-btn-main">
              Create my first roadmap
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/roadmap-list" className="lp-btn lp-btn-quiet">
              Browse fields first
            </Link>
          </div>
        </div>
        <PodProgress phases={[]} className="hidden h-52 w-52 sm:block" />
      </article>
    );
  }

  // Newest unfinished roadmap first, or the newest one if all are finished
  const main =
    roadmaps.find((r) => roadmapShare(r) < 1) ?? roadmaps[0];
  const others = roadmaps.filter((r) => r !== main);

  return (
    <>
      <Continue roadmap={main} />
      <section className="mt-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold">
            {others.length ? "Your other roadmaps" : "Ready for another goal?"}
          </h2>
          <Link
            to="/form"
            className="flex min-h-11 shrink-0 items-center gap-1.5 font-semibold text-[var(--violet)] hover:underline"
          >
            <Plus size={18} aria-hidden="true" /> New roadmap
          </Link>
        </div>
        {others.length > 0 && (
          <ul className="mt-3 divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-white">
            {others.slice(0, showAll ? undefined : VISIBLE).map((r) => {
              const progress = roadmapShare(r);
              return (
                <li key={r.id}>
                  <Link
                    to={`/roadmap/${r.id}`}
                    className="group grid items-center gap-x-6 gap-y-3 px-5 py-4 sm:grid-cols-[1fr_11rem]"
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold group-hover:text-[var(--violet)]">
                        {r.title}
                      </span>
                      <span className="text-sm text-[var(--muted)]">
                        {createdOn(r)}
                      </span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--mint)]">
                        <span className="block h-full rounded-full bg-[var(--green)]" style={{ width: percent(progress) }} />
                      </span>
                      <span className="w-10 text-right text-sm font-semibold tabular-nums">
                        {percent(progress)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {others.length > VISIBLE && (
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="mt-2 min-h-11 cursor-pointer font-semibold text-[var(--violet)] hover:underline"
          >
            {showAll ? "Show fewer" : `Show all ${others.length}`}
          </button>
        )}
      </section>
    </>
  );
};

export default RoadmapSection;
