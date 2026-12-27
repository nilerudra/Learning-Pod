import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { apiGeneral } from "../../../utils/urls";
import { getStoredUser } from "../../../utils/session";
import { FormError, FormPage, Panel } from "../../forms/Fields";
import ProgressBar from "./ProgressBar";
import StepPersonalInfo from "./Steps/StepPersonalInfo";
import StepEducationProfession from "./Steps/StepEducationProfession";
import StepFutureGoals from "./Steps/StepFutureGoals";
import StepSkillsExperience from "./Steps/StepSkillsExperience";
import StepLearningPreferences from "./Steps/StepLearningPreferences";
import StepChallenges from "./Steps/StepChallenges";

// title, intro, the part of the form data it fills, component
const STEPS = [
  ["About you", "This helps us pitch the roadmap at the right level.", "personalInfo", StepPersonalInfo],
  ["What you do now", "Any starting point is fine.", "educationProfession", StepEducationProfession],
  ["Your goal", "Name anything you want to get better at.", "futureGoals", StepFutureGoals],
  ["What you already know", "We’ll skip what you can do and build on it. Leave this empty if you’re new.", "skills", StepSkillsExperience],
  ["How you like to learn", "Your roadmap will suggest things that suit you.", "learningPreferences", StepLearningPreferences],
  ["What gets in the way", "Last step. We’ll plan around it.", "challenges", StepChallenges],
];

const MultiStepForm = () => {
  const navigate = useNavigate();
  // The Fields pages can suggest what to learn
  const interest = useLocation().state?.interest ?? "";
  const [step, setStep] = useState(1);
  const [reached, setReached] = useState(1);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const formRef = useRef(null);
  const headingRef = useRef(null);
  const firstRender = useRef(true);
  const [formData, setFormData] = useState(() => ({
    userId: localStorage.getItem("userId"),
    personalInfo: { fullName: getStoredUser()?.name ?? "", age: "", location: "" },
    educationProfession: { type: "", currentField: "", qualification: "", experience: "" },
    futureGoals: { primaryGoal: "", interestField: interest, details: "", learningStyle: "" },
    skills: { selected: [], manual: "", experience: { value: "", unit: "Months" } },
    learningPreferences: { resources: [], timeCommitment: "", style: "" },
    challenges: { learningChallenges: "", supportNeeded: "" },
  }));

  // Start each new step at its heading, for screens and screen readers alike
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [step, sending]);

  const goTo = (target) => {
    // Going forward needs the current step to be filled in
    if (target > step && !formRef.current.reportValidity()) return;
    setFailed(false);
    setStep(target);
    setReached(Math.max(reached, target));
  };

  const generate = async () => {
    setSending(true);
    setFailed(false);
    try {
      await axios.post(apiGeneral.generateRoadmap, {
        ...formData,
        // The server stores the learning style with the goals
        futureGoals: {
          ...formData.futureGoals,
          learningStyle: formData.learningPreferences.style,
        },
      });
      // Opens the newest roadmap, which is the one just made
      navigate("/roadmap", { state: { created: true } });
    } catch (error) {
      console.error("Error generating roadmap:", error);
      setFailed(true);
      setSending(false);
    }
  };

  const [title, intro, section, Step] = STEPS[step - 1];
  const last = step === STEPS.length;

  return (
    <FormPage wide title="Create your roadmap">
      {sending ? (
        <div role="status" className="rounded-xl bg-[var(--mint)] px-6 py-16 text-center">
          <Sparkles size={40} className="mx-auto text-[var(--violet)]" aria-hidden="true" />
          <h2 ref={headingRef} tabIndex={-1} className="mt-4 text-2xl font-bold !outline-none">
            Building your roadmap
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-[var(--muted)]">
            AI is planning your steps and finding courses. This can take a
            minute, so please keep this page open.
          </p>
          <p className="lp-typing mt-5" aria-hidden="true">
            <span /><span /><span />
          </p>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
          <ProgressBar
            steps={STEPS.map(([name]) => name)}
            step={step}
            reached={reached}
            onPick={goTo}
          />
          <Panel
            as="form"
            ref={formRef}
            onSubmit={(event) => {
              event.preventDefault();
              if (last) generate();
              else goTo(step + 1);
            }}
          >
            <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold !outline-none">
              {title}
            </h2>
            <p className="mt-1 text-[var(--muted)]">{intro}</p>
            <div className="mt-6 space-y-6">
              <Step
                data={formData[section]}
                update={(patch) =>
                  setFormData((prev) => ({ ...prev, [section]: { ...prev[section], ...patch } }))
                }
              />
              {failed && (
                <FormError>
                  We couldn’t create your roadmap. Your answers are still here, so please try again.
                </FormError>
              )}
            </div>
            <div className="mt-8 flex flex-wrap justify-between gap-3">
              {step > 1 && (
                <button type="button" onClick={() => goTo(step - 1)} className="lp-btn lp-btn-quiet">
                  <ArrowLeft size={18} aria-hidden="true" /> Back
                </button>
              )}
              <button type="submit" className="lp-btn lp-btn-main ml-auto">
                {last ? "Create my roadmap" : "Next"}
                {last ? (
                  <Sparkles size={18} aria-hidden="true" />
                ) : (
                  <ArrowRight size={18} aria-hidden="true" />
                )}
              </button>
            </div>
          </Panel>
        </div>
      )}
    </FormPage>
  );
};

export default MultiStepForm;
