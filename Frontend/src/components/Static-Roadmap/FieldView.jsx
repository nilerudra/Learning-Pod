import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import TOPICS from "../../../topics.json";
import { askForJSON } from "../../utils/askAI";
import { LoadError, Loading } from "../dashboard/States";
import PodProgress from "../dashboard/PodProgress";

const FieldView = ({ field }) => {
  const [topics, setTopics] = useState(TOPICS[field] ?? null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    // Only a field someone typed in themselves needs AI to list its topics
    if (TOPICS[field]) return;
    setFailed(false);
    try {
      const answer = await askForJSON(
        `List 8 to 12 main topics inside "${field}" that a curious beginner of any age could explore. ` +
          `Use short, plain names. Answer as a JSON array of strings.`
      );
      const names = answer.filter((name) => typeof name === "string" && name.trim());
      if (!names.length) throw new Error("No topics in the answer");
      setTopics([...new Set(names)]);
    } catch (error) {
      console.error("Error fetching topics:", error);
      setFailed(true);
    }
  }, [field]);

  useEffect(() => {
    window.scrollTo(0, 0);
    load();
  }, [load]);

  return (
    <>
      <Link
        to="/roadmap-list"
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--violet)] hover:underline"
      >
        <ArrowLeft size={18} aria-hidden="true" /> All fields
      </Link>
      <div className="mt-2 grid items-center gap-6 rounded-xl bg-[var(--mint)] p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-8">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold [overflow-wrap:anywhere] sm:text-4xl">{field}</h1>
          <p className="mt-3 max-w-lg text-[var(--muted)]">
            Answer six short steps and get a roadmap made for your age, level
            and free time. It’s saved, so you can track your progress.
          </p>
          <Link to="/form" state={{ interest: field }} className="lp-btn lp-btn-main mt-6">
            Create my roadmap <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <PodProgress phases={[]} className="hidden h-40 w-40 sm:block" />
      </div>

      <h2 className="mt-10 text-2xl font-bold">Look inside first</h2>
      <p className="mt-1 text-[var(--muted)]">Choose a topic to see what learning it could look like.</p>
      <div className="mt-4">
        {failed ? (
          <LoadError what="the topics" onRetry={load} />
        ) : !topics ? (
          <Loading label="Finding topics" className="h-40" />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => (
              <li key={topic}>
                <Link
                  to={`/static-roadmap?${new URLSearchParams({ field, topic })}`}
                  className="group flex h-full min-h-14 items-center justify-between gap-3 rounded-lg border border-[var(--line)] bg-white px-4 py-3 font-semibold transition-colors hover:border-[var(--violet)] hover:text-[var(--violet)]"
                >
                  <span className="min-w-0 [overflow-wrap:anywhere]">{topic}</span>
                  <ArrowRight size={18} className="shrink-0 text-[var(--violet)]" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default FieldView;
