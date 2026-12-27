import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, Folder, Hash, MessageCircle, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { domain } from "../../utils/domain";
import WORLD_FIELDS from "../../../fields.json";
import Footer from "../Footer";
import Logo from "../Logo";
import RoadmapDemo from "./RoadmapDemo";
import QuizDemo from "./QuizDemo";
import { FAQ } from "./faq";
import { loadFirebase, loadMainLayout } from "../../utils/preload";
import {
  ChatbotScene,
  ExplorerScene,
  FormScene,
  InterviewScene,
  LessonScene,
  PathScene,
  PodScene,
  ScoreScene,
  SketchScene,
  TickScene,
} from "./FeatureScenes";
import { PlayingContext } from "./useLoop";
import "../ui.css";
import "./landing.css";

const FIELD_COUNT = WORLD_FIELDS.reduce((n, c) => n + c.fields.length, 0);

// Two rows that mix categories, so every kind of subject is visible at once
const ROWS = [0, 1].map((row) =>
  [0, 1].flatMap((n) => WORLD_FIELDS.map((c) => c.fields[row * 2 + n]))
);

const NAV = [
  ["How it works", "#how"],
  ["Who it’s for", "#who"],
  ["Features", "#learn"],
  ["Pods", "#pods"],
  ["Questions", "#faq"],
];

const STEPS = [
  [FormScene, "Say what you want", "Six short steps about your goal, what you already know and the time you have."],
  [PathScene, "Get your roadmap", "AI turns it into three phases, from beginner to expert, with clear steps to follow."],
  [TickScene, "Learn at your pace", "Read a lesson, do a step, tick it off. Your progress is saved for next time."],
  [ScoreScene, "See how far you’ve come", "Finish a phase to unlock its quiz and find out what stuck."],
];

const PEOPLE = [
  ["Still at school", "Explore what’s out there before you choose a course or a career.", "var(--sun)"],
  ["Changing direction", "Find out which skills you already have and what to learn next.", "#ffc2b0"],
  ["Short on time", "Fit it around work and family. Stop today and pick it up next week.", "#fff"],
  ["Retired and curious", "Finally learn the thing you always said you would.", "#c4b5ff"],
];

const TOOLS = [
  [ExplorerScene, "Field explorer", `Not sure yet? Browse ${FIELD_COUNT} fields and see a roadmap for the ones you like.`],
  [SketchScene, "Whiteboard", "Draw it out, add sticky notes, then save or download your board."],
  [ChatbotScene, "AI chatbot", "Ask a question from any page and carry on with what you were doing."],
];

const Landing = () => {
  const navigate = useNavigate();
  const [signingIn, setSigningIn] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tempUser, setTempUser] = useState(null);
  const dialogRef = useRef(null);
  const [loggedIn] = useState(
    // There is no localStorage while the page is built
    () => typeof localStorage !== "undefined" && Boolean(localStorage.getItem("user"))
  );

  // Fetch what the main button needs once the page has settled, so a click works at once
  useEffect(() => {
    const load = loggedIn ? loadMainLayout : loadFirebase;
    const timer = setTimeout(() => load().catch(() => {}), 1500);
    return () => clearTimeout(timer);
  }, [loggedIn]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (tempUser && !dialog.open) dialog.showModal();
    if (!tempUser && dialog.open) dialog.close();
  }, [tempUser]);

  const handleStart = async () => {
    if (loggedIn) {
      navigate("/dashboard");
      return;
    }
    setSigningIn(true);
    try {
      const { auth, signInWithPopup, googleProvider } = await loadFirebase();
      const { user } = await signInWithPopup(auth, googleProvider);
      loadMainLayout().catch(() => {}); // the dashboard comes next
      setTempUser({
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        photo: user.photoURL,
      });
    } catch (error) {
      console.error("Login Failed:", error.message);
      const cancelled = [
        "auth/popup-closed-by-user",
        "auth/cancelled-popup-request",
      ];
      if (error.code === "auth/popup-blocked") {
        toast.error("Your browser blocked the sign-in window. Allow pop-ups and try again.");
      } else if (!cancelled.includes(error.code)) {
        toast.error("Google sign-in didn't work. Please try again.");
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleRoleSelect = async (role) => {
    setSaving(true);
    try {
      const { default: axios } = await import("axios");
      const response = await axios.post(`${domain}/api/auth`, {
        ...tempUser,
        role,
      });
      const serverUser = response.data.user;
      localStorage.setItem("user", JSON.stringify(serverUser));
      localStorage.setItem("userId", serverUser._id);
      navigate("/dashboard", { state: { user: serverUser } });
    } catch (error) {
      console.error("Role Selection Failed:", error.message);
      toast.error("We couldn't finish signing you in. Please try again.");
      setSaving(false);
    }
  };

  const playing = !useReducedMotion();

  const startLabel = loggedIn
    ? "Open dashboard"
    : signingIn
    ? "Opening Google…"
    : "Start learning free";

  const startButton = (style) => (
    <button
      type="button"
      onClick={handleStart}
      disabled={signingIn}
      className={`lp-btn ${style}`}
    >
      {startLabel}
      <ArrowRight size={18} aria-hidden="true" />
    </button>
  );

  return (
    <PlayingContext.Provider value={playing}>
    <div className="lp" data-playing={playing}>
      <header className="sticky top-0 z-40 bg-white">
        <div className="lp-wrap flex h-16 items-center justify-between gap-4">
          <a href="#top" className="lp-display flex items-center gap-2.5 text-xl font-bold tracking-tight">
            <Logo />
            Learning Pod
          </a>
          <nav className="hidden gap-7 lg:flex" aria-label="Page sections">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="font-medium transition-colors hover:text-[var(--violet)]">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleStart}
              disabled={signingIn}
              className="lp-btn lp-btn-quiet !min-h-11 !px-4 !py-2"
            >
              {loggedIn ? "Dashboard" : "Log in"}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="bg-[var(--mint)]">
          <div className="lp-wrap grid items-center gap-8 py-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
            <div className="min-w-0">
              <h1>Learn anything, one clear step at a time.</h1>
              <p className="mt-5 max-w-[34rem] text-lg text-[var(--muted)]">
                Tell Learning Pod what you want to do. It builds a roadmap around
                your life, teaches you each part and gives you people to learn
                with.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {startButton("lp-btn-main")}
                <a href="#how" className="lp-btn lp-btn-quiet">
                  See how it works
                </a>
              </div>
              <p className="mt-4 font-semibold">
                Free for everyone, at any age, whenever suits you.
              </p>
            </div>
            <RoadmapDemo />
          </div>
        </section>

        {/* Fields */}
        <section className="overflow-hidden bg-[var(--sun)] py-6" aria-label="Examples of fields you can explore">
          {ROWS.map((row, i) => (
            <div key={i} className="lp-marquee py-1.5" data-reverse={i === 1}>
              {[0, 1].map((copy) => (
                <ul key={copy} className="flex shrink-0" aria-hidden={copy === 1}>
                  {row.map((field) => (
                    <li key={field} className="lp-display mr-3 whitespace-nowrap rounded-full bg-white px-5 py-2 text-lg font-semibold">
                      {field}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          ))}
        </section>

        {/* How it works */}
        <section id="how" className="py-20 lg:py-28">
          <div className="lp-wrap">
            <h2 className="max-w-[18ch]">From “where do I start?” to “I did it”</h2>
            <ol className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(([Scene, title, text], i) => (
                <li key={title} className="min-w-0">
                  <Scene />
                  <h3 className="mt-5 text-xl font-semibold">
                    {i + 1}. {title}
                  </h3>
                  <p className="mt-2 text-[var(--muted)]">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Who it is for */}
        <section id="who" className="bg-[var(--sky)] py-20 lg:py-28">
          <div className="lp-wrap grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div>
              <h2>It’s never too early, or too late</h2>
              <p className="mt-5 max-w-[30rem] text-lg text-[var(--muted)]">
                You don’t need a degree, a tech background or a free afternoon.
                Bring something you’re curious about and start where you are.
              </p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {PEOPLE.map(([title, text, color]) => (
                <li
                  key={title}
                  className="rounded-xl p-6 transition-transform duration-300 hover:-translate-y-1.5"
                  style={{ background: color }}
                >
                  <h3 className="text-2xl font-semibold">{title}</h3>
                  <p className="mt-2">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Learning */}
        <section id="learn" className="py-20 lg:py-28">
          <div className="lp-wrap">
            <h2 className="max-w-[20ch]">Lessons, quizzes and practice in one place</h2>
            <div className="mt-12 grid gap-5 lg:grid-cols-2">
              <article className="min-w-0 rounded-xl bg-[var(--sun-pale)] p-6 sm:p-8">
                <h3 className="text-2xl font-semibold">Lessons in plain language</h3>
                <p className="mt-2 text-[var(--muted)]">
                  Key ideas, tips and examples for the phase you’re on. Read
                  online or download as a PDF.
                </p>
                <div className="mt-7">
                  <LessonScene />
                </div>
              </article>

              <article className="min-w-0 rounded-xl border-2 border-[var(--line)] p-6 sm:p-8">
                <h3 className="text-2xl font-semibold">Quizzes that unlock as you go</h3>
                <p className="mt-2 text-[var(--muted)]">
                  Ten questions per phase, with your answers reviewed at the end.
                  Have a go at this one.
                </p>
                <div className="mt-7">
                  <QuizDemo />
                </div>
              </article>

              <article className="grid min-w-0 items-center gap-8 rounded-xl bg-[var(--violet)] p-6 text-white sm:p-8 lg:col-span-2 lg:grid-cols-2">
                <div>
                  <h3 className="text-2xl font-semibold">Interview practice when you need it</h3>
                  <p className="mt-2 max-w-[32rem]">
                    Going for a job? After each quiz you get interview questions
                    to rehearse, and you can save them as a PDF.
                  </p>
                </div>
                <InterviewScene />
              </article>
            </div>
          </div>
        </section>

        {/* Pods */}
        <section id="pods" className="bg-[var(--sun-pale)] py-20 lg:py-28">
          <div className="lp-wrap grid items-center gap-12 lg:grid-cols-2">
            <div className="min-w-0">
              <h2>It’s easier to keep going with a pod</h2>
              <p className="mt-5 max-w-[34rem] text-lg text-[var(--muted)]">
                A pod is a small group with its own space. Start one with your
                friends, your family or your class.
              </p>
              <ul className="mt-8 space-y-6">
                {[
                  [Hash, "Join with a code", "Every pod has a short code. Share it and people are in."],
                  [MessageCircle, "Talk in one place", "Ask for help, share a win and keep each other going."],
                  [Folder, "Files that sort themselves", "Upload a PDF, Word or text file. AI reads it and picks a folder."],
                ].map(([Icon, title, text]) => (
                  <li key={title} className="flex gap-4">
                    <Icon size={24} className="mt-0.5 shrink-0 text-[var(--violet)]" aria-hidden="true" />
                    <div>
                      <h3 className="text-lg font-semibold">{title}</h3>
                      <p className="mt-1 text-[var(--muted)]">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <figure className="min-w-0">
              <PodScene />
              <figcaption className="mt-3 text-sm text-[var(--muted)]">
                Example of a pod with its code, chat and folders.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Other tools */}
        <section className="py-20 lg:py-28">
          <div className="lp-wrap">
            <h2>And a few handy extras</h2>
            <ul className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-3">
              {TOOLS.map(([Scene, title, text]) => (
                <li key={title} className="min-w-0">
                  <Scene />
                  <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                  <p className="mt-2 text-[var(--muted)]">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="bg-[var(--mint)] py-20 lg:py-28">
          <div className="lp-wrap grid gap-12 lg:grid-cols-[1fr_1.6fr]">
            <h2 className="max-w-[12ch]">Good questions to ask first</h2>
            <div className="space-y-3">
              {FAQ.map(([question, answer]) => (
                <details key={question} className="rounded-lg bg-white px-6">
                  <summary className="flex items-center justify-between gap-4 py-5 text-lg font-semibold">
                    {question}
                    <Plus size={20} className="shrink-0 text-[var(--violet)] transition-transform" aria-hidden="true" />
                  </summary>
                  <p className="max-w-[40rem] pb-6 text-[var(--muted)]">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing call to action */}
        <section className="bg-[var(--violet)] py-16 text-white lg:py-20">
          <div className="lp-wrap flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <h2 className="max-w-[18ch]">What have you always wanted to learn?</h2>
            {startButton("bg-[var(--sun)] !text-[var(--text)] hover:bg-white")}
          </div>
        </section>
      </main>

      <Footer links={NAV} />

      {/* Role picker, shown after Google sign-in */}
      <dialog
        ref={dialogRef}
        onClose={() => setTempUser(null)}
        aria-labelledby="role-title"
        className="m-auto w-[min(92vw,28rem)] rounded-xl bg-white p-7 text-[var(--text)] backdrop:bg-[#15322c]/60"
      >
        <h2 id="role-title" className="!text-2xl">
          How will you use Learning Pod?
        </h2>
        <div className="mt-6 grid gap-3">
          {[
            ["student", "I’m here to learn", "I want to learn something new."],
            ["teacher", "I’m here to teach", "I want to guide a group of learners."],
          ].map(([role, title, text]) => (
            <button
              key={role}
              type="button"
              disabled={saving}
              onClick={() => handleRoleSelect(role)}
              className="cursor-pointer rounded-lg border-2 border-[var(--line)] p-4 text-left transition-colors hover:border-[var(--violet)] hover:bg-[var(--violet-pale)] disabled:cursor-progress disabled:opacity-60"
            >
              <span className="block text-lg font-semibold">{title}</span>
              <span className="text-[var(--muted)]">{text}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 min-h-6 text-sm text-[var(--muted)]" aria-live="polite">
          {saving && "Signing you in. The first time can take up to a minute."}
        </p>
      </dialog>
    </div>
    </PlayingContext.Provider>
  );
};

export default Landing;
