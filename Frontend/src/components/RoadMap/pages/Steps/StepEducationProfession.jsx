import React from "react";
import { Choices, Field } from "../../../forms/Fields";

// Each answer has its own follow-up: the field it is saved in, the question, an example
const FOLLOW_UPS = {
  "At school": ["qualification", "Which class or grade are you in?", "For example, 8th grade"],
  "At college or university": ["currentField", "What are you studying?", "For example, history"],
  Working: ["currentField", "What is your job?", "For example, shop manager"],
  "Looking for work": ["currentField", "What have you studied or done before?", "For example, two years in retail"],
  Retired: ["currentField", "What did you do before?", "For example, teacher"],
  "Something else": ["currentField", "Tell us a little more", "For example, looking after my family"],
};

const StepEducationProfession = ({ data, update }) => {
  const [field, question, example] = FOLLOW_UPS[data.type] ?? [];

  return (
    <>
      <Choices
        legend="Which fits you best?"
        name="type"
        options={Object.keys(FOLLOW_UPS)}
        value={data.type}
        onChange={(type) => update({ type, currentField: "", qualification: "", experience: "" })}
        required
      />
      {field && (
        <Field key={data.type} label={question} optional>
          <input
            className="lp-input"
            placeholder={example}
            value={data[field]}
            onChange={(e) => update({ [field]: e.target.value })}
          />
        </Field>
      )}
      {data.type === "Working" && (
        <Field label="How long have you done it?" optional>
          <input
            className="lp-input"
            placeholder="For example, 2 years"
            value={data.experience}
            onChange={(e) => update({ experience: e.target.value })}
          />
        </Field>
      )}
    </>
  );
};

export default StepEducationProfession;
