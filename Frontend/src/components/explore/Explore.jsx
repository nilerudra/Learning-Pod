import React, { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { ArrowRight, Plus, Search } from "lucide-react";
import { apiGeneral } from "../../utils/urls";
import { colorFor, initials } from "../../utils/pods";
import { LoadError, Loading } from "../dashboard/States";
import "../ui.css";

const PodCard = ({ pod, isMember, joining, disabled, onJoin }) => {
  const count = pod.members?.length ?? 0;
  return (
    <article className="flex h-full flex-col rounded-xl border border-[var(--line)] bg-white p-5">
      <div className="flex items-center gap-3">
        <span
          className="grid h-12 w-12 shrink-0 place-items-center rounded-lg text-lg font-bold"
          style={{ background: colorFor(pod._id) }}
          aria-hidden="true"
        >
          {initials(pod.pod_name)}
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold leading-snug [overflow-wrap:anywhere]">{pod.pod_name}</h2>
          <p className="text-sm text-[var(--muted)]">
            {count} {count === 1 ? "member" : "members"}
          </p>
        </div>
      </div>
      {pod.pod_description && (
        <p className="mt-4 line-clamp-4 text-[var(--muted)] [overflow-wrap:anywhere]">
          {pod.pod_description}
        </p>
      )}
      <div className="mt-auto pt-5">
        {isMember ? (
          <Link to={`/pod?pod=${pod._id}`} className="lp-btn lp-btn-quiet w-full">
            Open chat <ArrowRight size={18} aria-hidden="true" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => onJoin(pod)}
            disabled={disabled}
            aria-label={`Join ${pod.pod_name}`}
            className="lp-btn lp-btn-main w-full"
          >
            {joining ? "Joining…" : "Join"}
          </button>
        )}
      </div>
    </article>
  );
};

const Explore = () => {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();
  const [pods, setPods] = useState(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [joiningId, setJoiningId] = useState(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await axios.get(`${apiGeneral.createPod}/get-pods?is_public=true`);
      setPods([...data].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
    } catch (error) {
      console.error("Error fetching pods:", error);
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    if (userId) load();
  }, [userId, load]);

  const join = async (pod) => {
    setJoiningId(pod._id);
    try {
      await axios.post(apiGeneral.joinPod, { unique_code: pod.unique_code, user_id: userId });
      toast.success(`You joined ${pod.pod_name}`);
    } catch (error) {
      // Already in it, for example joined in another tab: just open the chat
      if (error.response?.data?.message !== "User is already a member of this pod") {
        console.error("Error joining pod:", error);
        toast.error("We couldn’t join that pod. Please try again.");
        setJoiningId(null);
        return;
      }
    }
    navigate(`/pod?pod=${pod._id}`);
  };

  if (!userId) return <Navigate to="/" replace />;

  const query = search.trim().toLowerCase();
  const shown = (pods ?? []).filter((pod) =>
    `${pod.pod_name} ${pod.pod_description ?? ""}`.toLowerCase().includes(query)
  );

  return (
    // -m-5 cancels the padding of .content so the background fills the page
    <div className="ui -m-5 app-page bg-[#f5faf7] px-4 pb-28 pt-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">Find a pod</h1>
            <p className="mt-2 text-[var(--muted)]">
              These groups are open to everyone. Join one and say hello.
            </p>
          </div>
          <Link to="/create-pod" className="lp-btn lp-btn-quiet">
            <Plus size={19} aria-hidden="true" /> Start your own
          </Link>
        </div>

        {pods?.length > 0 && (
          <div className="relative mt-6 max-w-xl">
            <Search
              size={20}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search pods"
              placeholder="Search by name or subject"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="lp-input !pl-12"
            />
          </div>
        )}

        <div className="mt-6">
          {failed ? (
            <LoadError what="the pods" onRetry={load} />
          ) : !pods ? (
            <Loading label="Finding pods" className="h-72" />
          ) : pods.length === 0 ? (
            <p className="rounded-xl bg-[var(--mint)] p-6 text-lg font-semibold">
              No open pods yet. Yours could be the first.
            </p>
          ) : shown.length === 0 ? (
            <p className="text-[var(--muted)]">
              No pods match “{search.trim()}”. Try another word, or start your own.
            </p>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 min-[75rem]:grid-cols-3">
              {shown.map((pod) => (
                <li key={pod._id} className="min-w-0">
                  <PodCard
                    pod={pod}
                    isMember={pod.members?.some((member) => member.user_id === userId)}
                    joining={joiningId === pod._id}
                    disabled={joiningId !== null}
                    onJoin={join}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Explore;
