import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { Copy, Plus } from "lucide-react";
import { apiGeneral } from "../../utils/urls";
import { colorFor, initials, memberCount, useUserPods } from "../../utils/pods";
import { LoadError, Loading } from "./States";

const VISIBLE = 4;

const PodSection = ({ userId }) => {
  const { pods, failed, load } = useUserPods(userId);
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");

  const join = async (event) => {
    event.preventDefault();
    const uniqueCode = code.trim();
    if (!uniqueCode) {
      setJoinError("Enter the code someone shared with you.");
      return;
    }
    setJoining(true);
    setJoinError("");
    try {
      const { data } = await axios.post(apiGeneral.joinPod, {
        unique_code: uniqueCode,
        user_id: userId,
      });
      toast.success(`You joined ${data.pod_name}`);
      setCode("");
      load();
    } catch (error) {
      const message = error.response?.data?.message;
      setJoinError(
        message === "Pod not found"
          ? "No pod has that code. Check it and try again."
          : message === "User is already a member of this pod"
          ? "You’re already in this pod."
          : "We couldn’t join that pod. Please try again."
      );
    } finally {
      setJoining(false);
    }
  };

  const copy = async (pod) => {
    try {
      await navigator.clipboard.writeText(pod.unique_code);
      toast.success(`Code for ${pod.pod_name} copied`);
    } catch {
      toast.error(`Couldn’t copy. The code is ${pod.unique_code}`);
    }
  };

  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Your pods</h2>
        <Link
          to="/create-pod"
          className="flex min-h-11 items-center gap-1.5 font-semibold text-[var(--violet)] hover:underline"
        >
          <Plus size={18} aria-hidden="true" /> New pod
        </Link>
      </div>

      <div className="mt-3">
        {failed ? (
          <LoadError what="your pods" onRetry={load} />
        ) : !pods ? (
          <Loading label="Loading your pods" className="h-40" />
        ) : pods.length === 0 ? (
          <p className="rounded-xl bg-white p-5 text-[var(--muted)]">
            No pods yet. Start one with friends, or join with a code below.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-white">
            {pods.slice(0, VISIBLE).map((pod) => (
              <li key={pod._id} className="flex items-center gap-2 py-1 pr-2">
                <Link to={`/pod?pod=${pod._id}`} className="group flex min-w-0 flex-1 items-center gap-3 py-2.5 pl-4">
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-lg font-bold"
                    style={{ background: colorFor(pod._id) }}
                    aria-hidden="true"
                  >
                    {initials(pod.pod_name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold group-hover:text-[var(--violet)]">
                      {pod.pod_name}
                    </span>
                    <span className="block text-sm text-[var(--muted)]">
                      {memberCount(pod)}
                    </span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => copy(pod)}
                  aria-label={`Copy code for ${pod.pod_name}`}
                  title="Copy join code"
                  className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--mint)] hover:text-[var(--text)]"
                >
                  <Copy size={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {pods?.length > VISIBLE && (
          <Link to="/pod" className="mt-2 flex min-h-11 items-center font-semibold text-[var(--violet)] hover:underline">
            Show all {pods.length} pods
          </Link>
        )}
      </div>

      <form onSubmit={join} className="mt-4 rounded-xl bg-[var(--sun-pale)] p-5" noValidate>
        <label htmlFor="pod-code" className="font-semibold">
          Got a pod code?
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="pod-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck="false"
            aria-invalid={Boolean(joinError)}
            aria-describedby={joinError ? "pod-code-error" : undefined}
            className="min-h-12 w-full min-w-0 rounded-lg border-[1.5px] border-[#a08a45] bg-white px-3 font-mono"
          />
          <button type="submit" disabled={joining} className="lp-btn lp-btn-main !px-5">
            {joining ? "Joining…" : "Join"}
          </button>
        </div>
        {joinError && (
          <p id="pod-code-error" role="alert" className="mt-2 text-sm font-semibold text-[#a8321a]">
            {joinError}
          </p>
        )}
      </form>
    </section>
  );
};

export default PodSection;
