import React from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import {
  createdOn,
  percent,
  roadmapShare,
  stepName,
  useUserRoadmaps,
} from "../../../utils/roadmaps";
import { LoadError, Loading } from "../../dashboard/States";
import PodProgress from "../../dashboard/PodProgress";
import "../../ui.css";

const statusOf = (progress) =>
  progress === 0 ? "Not started" : progress < 1 ? `${percent(progress)} done` : "Finished";

export const RoadmapCard = ({ roadmap }) => {
  const progress = roadmapShare(roadmap);
  const steps = roadmap.keySkills ?? [];

  return (
    <Link
      to={`/roadmap/${roadmap.id}`}
      className="group flex h-full flex-col rounded-xl border border-[var(--line)] bg-white p-5 transition-colors hover:border-[var(--violet)] sm:p-6"
    >
      <h2 className="text-xl font-bold leading-snug [overflow-wrap:anywhere] group-hover:text-[var(--violet)]">
        {roadmap.title}
      </h2>
      <p className="mt-1 text-sm text-[var(--muted)]">{createdOn(roadmap)}</p>

      {steps.length > 0 && (
        <div className="mt-5">
          <p className="text-sm text-[var(--muted)]">First steps</p>
          <ol className="mt-1.5 space-y-1.5">
            {steps.map((step, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="font-semibold tabular-nums text-[var(--violet)]" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="line-clamp-2 min-w-0">{stepName(step)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-auto pt-6">
        <div className="flex items-center justify-between gap-3 font-semibold">
          <span>{statusOf(progress)}</span>
          <ArrowRight
            size={19}
            className="text-[var(--violet)] transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--mint)]">
          <div
            className="h-full rounded-full bg-[var(--green)]"
            style={{ width: percent(progress) }}
          />
        </div>
      </div>
    </Link>
  );
};

const Home = () => {
  const userId = localStorage.getItem("userId");
  const { roadmaps, failed, load } = useUserRoadmaps(userId);

  if (!userId) return <Navigate to="/" replace />;

  return (
    // -m-5 cancels the padding of .content so the background fills the page
    <div className="ui -m-5 app-page bg-[#f5faf7] px-4 pb-24 pt-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">My roadmaps</h1>
            <p className="mt-2 text-[var(--muted)]">
              Pick up where you left off, or start on a new goal.
            </p>
          </div>
          {roadmaps?.length > 0 && (
            <Link to="/form" className="lp-btn lp-btn-main">
              <Plus size={19} aria-hidden="true" /> New roadmap
            </Link>
          )}
        </div>

        <div className="mt-8">
          {failed ? (
            <LoadError what="your roadmaps" onRetry={load} />
          ) : !roadmaps ? (
            <Loading label="Loading your roadmaps" className="h-72" />
          ) : roadmaps.length === 0 ? (
            <div className="grid items-center gap-6 rounded-xl bg-[var(--mint)] p-6 sm:grid-cols-[1fr_auto] sm:p-8">
              <div>
                <h2 className="text-2xl font-bold">Your first roadmap starts here</h2>
                <p className="mt-2 max-w-md text-[var(--muted)]">
                  Tell us what you want to learn in six short steps, and AI will
                  plan the way there.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/form" className="lp-btn lp-btn-main">
                    Create a roadmap
                  </Link>
                  <Link to="/roadmap-list" className="lp-btn lp-btn-quiet">
                    Browse fields first
                  </Link>
                </div>
              </div>
              <PodProgress phases={[]} className="hidden h-44 w-44 sm:block" />
            </div>
          ) : (
            <ul className="grid gap-5 md:grid-cols-2 min-[75rem]:grid-cols-3">
              {roadmaps.map((roadmap) => (
                <li key={roadmap.id} className="min-w-0">
                  <RoadmapCard roadmap={roadmap} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
