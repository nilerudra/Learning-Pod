import React from "react";
import { Choices, Field } from "../../../forms/Fields";

const SKILLS = [
  "Writing & Content Creation",
  "Public Speaking",
  "Teaching & Training",
  "Cooking & Culinary Arts",
  "Fitness & Wellness",
  "Sports Coaching",
  "Photography",
  "Video Editing",
  "Graphic Design",
  "Music Production",
  "Programming",
  "Finance & Investing",
  "Marketing & Sales",
  "Project Management",
  "Entrepreneurship",
  "Psychology & Counseling",
];

const StepSkillsExperience = ({ data, update }) => {
  const setExperience = (patch) => update({ experience: { ...data.experience, ...patch } });

  return (
    <>
      <Choices
        legend="Skills you have"
        hint="Pick as many as you like."
        name="skills"
        options={SKILLS}
        value={data.selected}
        onChange={(selected) => update({ selected })}
        multiple
      />
      <Field label="Any other skills" optional>
        <textarea
          rows={3}
          className="lp-input"
          value={data.manual}
          onChange={(e) => update({ manual: e.target.value })}
        />
      </Field>
      <fieldset>
        <legend className="font-semibold">
          How long have you practised them?
          <span className="font-normal text-[var(--muted)]"> (optional)</span>
        </legend>
        <div className="mt-1.5 flex gap-3">
          <input
            type="number"
            inputMode="numeric"
            min="0"
            aria-label="Length of time"
            className="lp-input !w-28"
            value={data.experience.value}
            onChange={(e) => setExperience({ value: e.target.value })}
          />
          <select
            aria-label="Months or years"
            className="lp-input !w-36"
            value={data.experience.unit}
            onChange={(e) => setExperience({ unit: e.target.value })}
          >
            <option>Months</option>
            <option>Years</option>
          </select>
        </div>
      </fieldset>
    </>
  );
};

export default StepSkillsExperience;
