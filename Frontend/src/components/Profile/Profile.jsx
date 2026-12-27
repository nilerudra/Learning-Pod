import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getStoredUser } from "../../utils/session";
import { useUserRoadmaps } from "../../utils/roadmaps";
import { colorFor, initials, memberCount, useUserPods } from "../../utils/pods";
import { LoadError, Loading } from "../dashboard/States";
import { RoadmapCard } from "../RoadMap/pages/Home";
import ProfileHeader from "./ProfileHeader";
import "../ui.css";

const SHOWN = 3;

const Section = ({ title, items, failed, onRetry, what, allPath, empty, children }) => (
  <section className="mt-10">
    <div className="flex flex-wrap items-center justify-between gap-x-4">
      <h2 className="text-2xl font-bold">{title}</h2>
      {items?.length > SHOWN && (
        <Link
          to={allPath}
          className="flex min-h-11 items-center gap-1.5 font-semibold text-[var(--violet)] hover:underline"
        >
          See all {items.length} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )}
    </div>
    <div className="mt-4">
      {failed ? (
        <LoadError what={what} onRetry={onRetry} />
      ) : !items ? (
        <Loading label={`Loading ${what}`} className="h-40" />
      ) : items.length === 0 ? (
        empty
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 min-[75rem]:grid-cols-3">
          {items.slice(0, SHOWN).map((item) => (
            <li key={item.id ?? item._id} className="min-w-0">
              {children(item)}
            </li>
          ))}
        </ul>
      )}
    </div>
  </section>
);

const Empty = ({ text, to, action }) => (
  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--line)] bg-white p-5">
    <p>{text}</p>
    <Link to={to} className="lp-btn lp-btn-main">
      {action}
    </Link>
  </div>
);

const Profile = () => {
  const userId = localStorage.getItem("userId");
  const [user] = useState(getStoredUser);
  const { roadmaps, failed: roadmapsFailed, load: loadRoadmaps } = useUserRoadmaps(userId);
  const { pods, failed: podsFailed, load: loadPods } = useUserPods(userId);

  if (!userId) return <Navigate to="/" replace />;

  // The API counts quizzes as topics too, so never count more than a roadmap's steps
  const stepsDone = roadmaps?.reduce(
    (sum, r) => sum + Math.min(r.completedTopics ?? 0, r.totalTopics ?? 0),
    0
  );

  return (
    // -m-5 cancels the padding of .content so the background fills the page
    <div className="ui -m-5 app-page bg-[#f5faf7] px-4 pb-20 pt-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <ProfileHeader
          user={user}
          userId={userId}
          stats={[
            [roadmaps?.length, "Roadmaps"],
            [stepsDone, "Steps done"],
            [pods?.length, "Pods"],
          ]}
        />

        <Section
          title="Your roadmaps"
          what="your roadmaps"
          items={roadmaps}
          failed={roadmapsFailed}
          onRetry={loadRoadmaps}
          allPath="/career-path"
          empty={<Empty text="Pick something to learn and get a plan for it." to="/form" action="Create a roadmap" />}
        >
          {(roadmap) => <RoadmapCard roadmap={roadmap} />}
        </Section>

        <Section
          title="Your pods"
          what="your pods"
          items={pods}
          failed={podsFailed}
          onRetry={loadPods}
          allPath="/pod"
          empty={<Empty text="Learn together with friends or people who share your goal." to="/explore" action="Find a pod" />}
        >
          {(pod) => (
            <Link
              to={`/pod?pod=${pod._id}`}
              className="flex h-full items-center gap-4 rounded-xl border border-[var(--line)] bg-white p-4 transition-colors hover:border-[var(--violet)]"
            >
              <span
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg font-bold"
                style={{ background: colorFor(pod._id) }}
                aria-hidden="true"
              >
                {initials(pod.pod_name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{pod.pod_name}</span>
                <span className="block text-sm text-[var(--muted)]">{memberCount(pod)}</span>
              </span>
            </Link>
          )}
        </Section>
      </div>
    </div>
  );
};

export default Profile;
