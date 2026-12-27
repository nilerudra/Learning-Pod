import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { toast } from "react-toastify";
import { ArrowLeft, ArrowRight, Check, Download, PlayCircle, Search } from "lucide-react";
import { percent, share, splitPhase } from "../../../utils/roadmaps";
import { getStudy, loadLesson, outlineOf, saveStudy } from "../../../utils/lessons";
import { markdownBlocks, savePdf } from "../../../utils/pdf";
import { Panel } from "../../forms/Fields";
import { Loading } from "../../dashboard/States";
import StudyPage from "../StudyPage";
import { Course } from "../pages/RoadmapPhase";

const COURSES = "Courses to try";

const LookUp = ({ topic, subject }) => {
  const query = encodeURIComponent(`${topic} ${subject}`);
  const style =
    "inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--violet)] hover:underline";
  return (
    <div className="mt-6 flex flex-wrap gap-x-6">
      <a
        href={`https://www.youtube.com/results?search_query=${query}`}
        target="_blank"
        rel="noreferrer"
        className={style}
      >
        <PlayCircle size={18} aria-hidden="true" /> Find videos
      </a>
      <a
        href={`https://www.google.com/search?q=${query}`}
        target="_blank"
        rel="noreferrer"
        className={style}
      >
        <Search size={18} aria-hidden="true" /> Search the web
      </a>
    </div>
  );
};

const Lesson = ({ phase, index, roadmapId }) => {
  const { level, name } = splitPhase(phase.phaseName);
  const [lesson, setLesson] = useState(null);
  const [study, setStudy] = useState(() => getStudy(roadmapId, index));
  const [notesSaved, setNotesSaved] = useState(true);
  const [current, setCurrent] = useState(0);
  const panelRef = useRef(null);
  const headingRef = useRef(null);
  const moved = useRef(false);

  const load = useCallback(async () => {
    setLesson(null);
    setCurrent(0);
    try {
      setLesson(await loadLesson(roadmapId, index, phase));
    } catch (error) {
      console.error("Error loading lesson:", error);
      setLesson({ parts: outlineOf(phase), courses: [], outline: true });
    }
  }, [roadmapId, index, phase]);

  useEffect(() => {
    load();
  }, [load]);

  // Start each new part at its top
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    panelRef.current?.scrollIntoView();
    headingRef.current?.focus({ preventScroll: true });
  }, [current]);

  const update = (changes) => {
    const next = { ...study, ...changes };
    setStudy(next);
    return saveStudy(roadmapId, index, next);
  };

  const courses = lesson?.courses.length ? lesson.courses : phase.recommendedCourses ?? [];
  const parts = lesson
    ? [...lesson.parts, ...(courses.length ? [{ title: COURSES, isCourses: true }] : [])]
    : [];
  const part = parts[current];
  const isLast = current === parts.length - 1;
  const isRead = ({ title }) => study.read.includes(title);
  const readCount = parts.filter(isRead).length;

  const goTo = (i) => {
    moved.current = true;
    setCurrent(i);
  };

  const finishPart = () => {
    if (!isRead(part)) update({ read: [...study.read, part.title] });
    if (!isLast) goTo(current + 1);
  };

  const download = async () => {
    try {
      await savePdf(name, [
        { text: name, size: 18, bold: true },
        ...lesson.parts.flatMap(({ title, text }) => [
          { text: title, size: 15, bold: true },
          ...markdownBlocks(text),
        ]),
        ...(study.notes.trim()
          ? [{ text: "My notes", size: 15, bold: true }, ...markdownBlocks(study.notes)]
          : []),
      ]);
    } catch (error) {
      console.error("Error making PDF:", error);
      toast.error("We couldn’t make the PDF. Please try again.");
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold leading-tight [overflow-wrap:anywhere] sm:text-4xl">{name}</h1>
          {level && <p className="mt-1 text-[var(--muted)]">{level} lesson</p>}
        </div>
        {parts.length > 0 && (
          <button type="button" onClick={download} className="lp-btn lp-btn-quiet">
            <Download size={18} aria-hidden="true" /> Download PDF
          </button>
        )}
      </div>

      {!lesson ? (
        <Loading
          label="Writing your lesson. The first time can take a minute"
          className="mt-6 h-72"
        />
      ) : !part ? (
        <Panel className="mt-6">
          <p className="font-semibold">We couldn’t write this lesson.</p>
          <button type="button" onClick={load} className="lp-btn lp-btn-main mt-4">
            Try again
          </button>
        </Panel>
      ) : (
        <>
          {lesson.outline && (
            <div
              role="status"
              className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-lg bg-[var(--sun-pale)] px-4 py-2"
            >
              <p>The full lesson isn’t available right now. Here are the topics to study.</p>
              <button
                type="button"
                onClick={load}
                className="min-h-11 cursor-pointer font-semibold underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          )}
          <div className="mt-6 grid items-start gap-6 min-[72rem]:grid-cols-[minmax(0,1fr)_18rem]">
            <div ref={panelRef} className="min-w-0 scroll-mt-[calc(var(--shell-top)+1rem)]">
              <Panel>
                <div className="flex items-center gap-4">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--mint)]">
                    <div
                      className="h-full rounded-full bg-[var(--green)] transition-[width] duration-300"
                      style={{ width: percent(share(readCount, parts.length)) }}
                    />
                  </div>
                  <span className="text-sm tabular-nums text-[var(--muted)]">
                    Part {current + 1} of {parts.length}
                  </span>
                </div>

                <article key={current} className="lp-step mt-6">
                  <h2
                    ref={headingRef}
                    tabIndex={-1}
                    className="text-2xl font-bold !outline-none [overflow-wrap:anywhere] sm:text-3xl"
                  >
                    {part.title}
                  </h2>
                  {part.isCourses ? (
                    <ul className="mt-3 max-w-2xl divide-y divide-[var(--line)]">
                      {courses.map((course, i) => (
                        <li key={i}>
                          <Course course={course} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <>
                      <div className="ai-answer lesson-text mt-4">
                        <ReactMarkdown>{part.text}</ReactMarkdown>
                      </div>
                      {part.title !== "Introduction" && <LookUp topic={part.title} subject={name} />}
                    </>
                  )}
                </article>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-5">
                  <button
                    type="button"
                    onClick={() => goTo(current - 1)}
                    className={`lp-btn lp-btn-quiet ${current === 0 ? "invisible" : ""}`}
                  >
                    <ArrowLeft size={18} aria-hidden="true" /> Back
                  </button>
                  {isLast && isRead(part) ? (
                    <Link to={`/roadmap/${roadmapId}`} className="lp-btn lp-btn-main">
                      Tick off your steps <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                  ) : (
                    <button type="button" onClick={finishPart} className="lp-btn lp-btn-main">
                      {isLast ? "Finish lesson" : "Next"}
                      {isLast ? (
                        <Check size={18} aria-hidden="true" />
                      ) : (
                        <ArrowRight size={18} aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>
                {isLast && isRead(part) && (
                  <p role="status" className="mt-4 rounded-lg bg-[var(--sun-pale)] p-4 font-semibold">
                    Lesson finished. Tick the steps you’ve done on your roadmap to unlock the quiz.
                  </p>
                )}
              </Panel>
            </div>

            <div className="min-w-0 space-y-6">
              <nav aria-label="Parts of this lesson">
                <h2 className="text-lg font-bold">In this lesson</h2>
                <ol className="mt-2 space-y-1">
                  {parts.map((item, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        aria-current={i === current ? "step" : undefined}
                        className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-1.5 text-left leading-snug ${
                          i === current
                            ? "bg-[var(--violet-pale)] font-semibold"
                            : "hover:bg-[var(--mint)]"
                        }`}
                      >
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                            isRead(item) ? "bg-[var(--sun)]" : "bg-white text-[var(--violet)]"
                          }`}
                        >
                          {isRead(item) ? <Check size={15} aria-label="Read" /> : i + 1}
                        </span>
                        <span className="min-w-0 [overflow-wrap:anywhere]">{item.title}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>

              <label className="block rounded-xl bg-[var(--sun-pale)] p-4">
                <span className="lp-display text-lg font-bold">My notes</span>
                <textarea
                  value={study.notes}
                  onChange={(event) => setNotesSaved(update({ notes: event.target.value }))}
                  rows={5}
                  placeholder="Write down what you want to remember"
                  className="lp-input mt-2 resize-y"
                />
                <span className="mt-2 block text-sm">
                  {notesSaved
                    ? "Saved on this device as you type."
                    : "This device is out of space, so your notes aren’t saved."}
                </span>
              </label>
            </div>
          </div>
        </>
      )}
    </>
  );
};

const LearnNow = () => (
  <StudyPage>
    {({ phase, index, roadmapId }) => (
      <Lesson key={`${roadmapId}-${index}`} phase={phase} index={index} roadmapId={roadmapId} />
    )}
  </StudyPage>
);

export default LearnNow;
