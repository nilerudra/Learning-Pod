import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowRight, Check, Download, RotateCcw, X } from "lucide-react";
import { percent, share, splitPhase } from "../../../utils/roadmaps";
import { loadQuiz, saveQuizDone } from "../../../utils/quiz";
import { savePdf } from "../../../utils/pdf";
import { Panel } from "../../forms/Fields";
import { Loading } from "../../dashboard/States";
import PodProgress from "../../dashboard/PodProgress";
import StudyPage from "../StudyPage";

const Question = ({ item, number, total, picked, onPick, onNext }) => {
  const headingRef = useRef(null);
  const right = picked === item.answer;

  useEffect(() => {
    if (number > 1) headingRef.current?.focus();
  }, [number]);

  return (
    <Panel>
      <div className="flex items-center gap-4">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--mint)]">
          <div
            className="h-full rounded-full bg-[var(--green)] transition-[width] duration-300"
            style={{ width: percent(share(number - (picked ? 0 : 1), total)) }}
          />
        </div>
        <span className="text-sm tabular-nums text-[var(--muted)]">
          Question {number} of {total}
        </span>
      </div>

      <div key={number} className="lp-step mt-6">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-bold leading-snug !outline-none [overflow-wrap:anywhere] sm:text-2xl"
        >
          {item.question}
        </h2>
        {item.quote && <p className="mt-2 text-lg [overflow-wrap:anywhere]">“{item.quote}”</p>}
        <div className="mt-5 grid gap-2.5 md:grid-cols-2">
          {item.options.map((option) => {
            const isRight = picked && option === item.answer;
            const isWrong = picked === option && !right;
            return (
              <button
                key={option}
                type="button"
                aria-disabled={Boolean(picked)}
                onClick={() => !picked && onPick(option)}
                className={`flex min-h-14 items-center justify-between gap-3 rounded-lg border-2 px-4 py-2.5 text-left font-medium transition-colors [overflow-wrap:anywhere] ${
                  isRight
                    ? "border-[var(--green)] bg-[var(--mint)]"
                    : isWrong
                    ? "border-[var(--coral)] bg-[#ffe6df]"
                    : picked
                    ? "border-[var(--line)] text-[var(--muted)]"
                    : "cursor-pointer border-[var(--line)] hover:border-[var(--violet)]"
                }`}
              >
                <span className="min-w-0">{option}</span>
                {isRight && <Check size={20} className="shrink-0" aria-label="Correct answer" />}
                {isWrong && <X size={20} className="shrink-0" aria-label="Your answer" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex min-h-12 flex-wrap items-center justify-between gap-4">
        <p aria-live="polite" className="min-w-0 max-w-xl flex-1 basis-64">
          {picked && (
            <>
              <strong>{right ? "Correct." : "Not quite."}</strong> {item.why}
            </>
          )}
        </p>
        {picked && (
          <button type="button" onClick={onNext} className="lp-btn lp-btn-main">
            {number === total ? "See my score" : "Next question"}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        )}
      </div>
    </Panel>
  );
};

const Results = ({ questions, answers, practice, name, roadmapId, onStart }) => {
  const missed = questions.filter((q, i) => answers[i] !== q.answer);
  const score = questions.length - missed.length;
  const result = share(score, questions.length);

  const download = async () => {
    try {
      await savePdf(`${name} practice questions`, [
        { text: `Practice questions: ${name}`, size: 16, bold: true },
        ...practice.map((question, i) => ({ text: `${i + 1}. ${question}` })),
      ]);
    } catch (error) {
      console.error("Error making PDF:", error);
      toast.error("We couldn’t make the PDF. Please try again.");
    }
  };

  return (
    <div className="lp-step space-y-10">
      <div className="grid items-center gap-6 rounded-xl bg-[var(--mint)] p-6 sm:grid-cols-[1fr_auto] sm:p-8">
        <div role="status">
          <h2 className="text-3xl font-bold">
            You got {score} of {questions.length} right
          </h2>
          <p className="mt-2 text-lg text-[var(--muted)]">
            {result === 1
              ? "Every answer correct. Well done!"
              : result >= 0.7
              ? "Good work. Look at the ones you missed below."
              : "Go over the answers below, then have another try."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {missed.length > 0 && (
              <button type="button" onClick={() => onStart(missed)} className="lp-btn lp-btn-main">
                <RotateCcw size={18} aria-hidden="true" /> Retry the ones I missed
              </button>
            )}
            <Link
              to={`/roadmap/${roadmapId}`}
              className={`lp-btn ${missed.length ? "lp-btn-quiet" : "lp-btn-main"}`}
            >
              Back to my roadmap
            </Link>
          </div>
        </div>
        {/* The peas fill one after the other as the score goes up */}
        <PodProgress
          phases={[0, 1, 2].map((i) => Math.min(1, Math.max(0, result * 3 - i)))}
          className="hidden h-44 w-44 sm:block"
        />
      </div>

      {missed.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold">Worth another look</h2>
          <ul className="mt-4 space-y-3">
            {questions.map((q, i) =>
              answers[i] === q.answer ? null : (
                <li key={i} className="rounded-xl border border-[var(--line)] bg-white p-5 [overflow-wrap:anywhere]">
                  <p className="font-semibold">{q.quote ? `“${q.quote}”` : q.question}</p>
                  <p className="mt-3 flex gap-2.5">
                    <X size={19} className="mt-0.5 shrink-0 text-[#a8321a]" aria-label="You answered" />
                    <span className="min-w-0">{answers[i]}</span>
                  </p>
                  <p className="mt-1.5 flex gap-2.5 font-semibold">
                    <Check size={19} className="mt-0.5 shrink-0 text-[var(--green)]" aria-label="Correct answer" />
                    <span className="min-w-0">{q.answer}</span>
                  </p>
                  {q.why && <p className="mt-2 text-[var(--muted)]">{q.why}</p>}
                </li>
              )
            )}
          </ul>
        </section>
      )}

      {practice.length > 0 && (
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">Practise in your own words</h2>
              <p className="mt-1 text-[var(--muted)]">
                Say or write your answers. Good before an exam or an interview.
              </p>
            </div>
            <button type="button" onClick={download} className="lp-btn lp-btn-quiet">
              <Download size={18} aria-hidden="true" /> Download PDF
            </button>
          </div>
          <ol className="mt-4 divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-white px-5">
            {practice.map((question, i) => (
              <li key={i} className="flex gap-3 py-3.5">
                <span className="w-5 shrink-0 font-semibold tabular-nums text-[var(--violet)]">{i + 1}</span>
                <span className="min-w-0 [overflow-wrap:anywhere]">{question}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
};

const Quiz = ({ roadmap, phase, index, roadmapId }) => {
  const { level, name } = splitPhase(phase.phaseName);
  const [quiz, setQuiz] = useState(); // undefined while loading, null if there is none
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [current, setCurrent] = useState(0);
  const saved = useRef(false);
  const latest = useRef(0);

  const start = (list) => {
    setQuestions(list);
    setAnswers([]);
    setCurrent(0);
    window.scrollTo(0, 0);
  };

  const load = useCallback(async () => {
    const request = ++latest.current;
    setQuiz(undefined);
    const next = await loadQuiz(roadmap, phase);
    if (request !== latest.current) return; // a newer request has taken over
    setQuiz(next);
    setQuestions(next?.questions ?? []);
  }, [roadmap, phase]);

  useEffect(() => {
    load();
  }, [load]);

  const next = () => {
    setCurrent(current + 1);
    if (current + 1 < questions.length) return;
    window.scrollTo(0, 0);
    if (saved.current) return;
    saved.current = true;
    saveQuizDone(roadmapId, index).catch((error) => {
      console.error("Error saving quiz:", error);
      saved.current = false;
      toast.error("Your quiz result wasn’t saved to your roadmap.");
    });
  };

  const finished = questions.length > 0 && current === questions.length;

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold leading-tight [overflow-wrap:anywhere] sm:text-4xl">{name}</h1>
      <p className="mt-1 text-[var(--muted)]">{level ? `${level} quiz` : "Quiz"}</p>
      <div className="mt-6">
        {quiz === undefined ? (
          <Loading label="Writing your questions" className="h-72" />
        ) : !quiz ? (
          <Panel role="alert">
            <p className="font-semibold">We couldn’t write a quiz for this phase right now.</p>
            <button type="button" onClick={load} className="lp-btn lp-btn-main mt-4">
              Try again
            </button>
          </Panel>
        ) : finished ? (
          <Results
            questions={questions}
            answers={answers}
            practice={quiz.practice}
            name={name}
            roadmapId={roadmapId}
            onStart={start}
          />
        ) : (
          <>
            {quiz.simple && (
              <p role="status" className="mb-4 rounded-lg bg-[var(--sun-pale)] px-4 py-3">
                The AI quiz isn’t available right now, so this one uses the steps in your roadmap.
              </p>
            )}
            <Question
              item={questions[current]}
              number={current + 1}
              total={questions.length}
              picked={answers[current]}
              onPick={(option) => setAnswers([...answers, option])}
              onNext={next}
            />
          </>
        )}
      </div>
    </div>
  );
};

const TakeQuiz = () => (
  <StudyPage>
    {(study) => <Quiz key={`${study.roadmapId}-${study.index}`} {...study} />}
  </StudyPage>
);

export default TakeQuiz;
