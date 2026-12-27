import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { colorFor, initials, memberCount } from "../../utils/pods";
import { LoadError, Loading } from "../dashboard/States";

export default function PodList({ pods, failed, onRetry }) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const shown = (pods ?? []).filter((pod) =>
    `${pod.pod_name} ${pod.pod_description ?? ""}`.toLowerCase().includes(query)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">My pods</h1>
          <p className="mt-2 text-[var(--muted)]">Open a pod to chat, share files and see tasks.</p>
        </div>
        <Link to="/create-pod" className="lp-btn lp-btn-main">
          <Plus size={19} aria-hidden="true" /> New pod
        </Link>
      </div>

      {pods?.length > 0 && (
        <div className="relative mt-6 max-w-md">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search your pods"
            placeholder="Search your pods"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-h-11 w-full rounded-lg border-[1.5px] border-[#7d968d] bg-white pl-10 pr-3 placeholder:text-[var(--muted)]"
          />
        </div>
      )}

      <div className="mt-6">
        {failed ? (
          <LoadError what="your pods" onRetry={onRetry} />
        ) : !pods ? (
          <Loading label="Loading your pods" className="h-40" />
        ) : shown.length === 0 ? (
          <p className="text-[var(--muted)]">
            {query
              ? `No pods match “${search.trim()}”.`
              : "No pods yet. Create one, or join with a code from the home page."}
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 min-[75rem]:grid-cols-3">
            {shown.map((pod) => (
              <li key={pod._id} className="min-w-0">
                <Link
                  to={`/pod?pod=${pod._id}`}
                  className="flex h-full items-center gap-4 rounded-xl border border-[var(--line)] bg-white p-4 transition-colors hover:border-[var(--violet)]"
                >
                  <span
                    className="grid h-14 w-14 shrink-0 place-items-center rounded-lg text-lg font-bold"
                    style={{ background: colorFor(pod._id) }}
                    aria-hidden="true"
                  >
                    {initials(pod.pod_name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-lg font-semibold">{pod.pod_name}</span>
                    {pod.pod_description && (
                      <span className="block truncate text-sm text-[var(--muted)]">
                        {pod.pod_description}
                      </span>
                    )}
                    <span className="block text-sm text-[var(--muted)]">{memberCount(pod)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
