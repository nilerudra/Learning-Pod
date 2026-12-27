import React from "react";
import { Choices, Field } from "../../../forms/Fields";

const GOALS = [
  "Learn for fun",
  "Do better at school",
  "Go on to further study",
  "Get a job",
  "Grow in my current job",
  "Switch careers",
  "Start a business",
  "Become a freelancer",
];

const DETAILS = {
  "Go on to further study": ["Which course or subject?", "For example, a nursing degree"],
  "Start a business": ["What is your business idea?", "For example, a neighbourhood bakery"],
};

const StepFutureGoals = ({ data, update }) => {
  const [question, example] = DETAILS[data.primaryGoal] ?? [];

  return (
    <>
      <Field label="What do you want to learn?">
        <input
          className="lp-input"
          placeholder="For example, baking, Spanish, maths or web design"
          value={data.interestField}
          onChange={(e) => update({ interestField: e.target.value })}
          pattern=".*\S.*"
          title="Please enter something you want to learn"
          required
        />
      </Field>
      <Choices
        legend="Why do you want to learn it?"
        name="goal"
        options={GOALS}
        value={data.primaryGoal}
        onChange={(primaryGoal) => update({ primaryGoal, details: "" })}
        required
      />
      {question && (
        <Field label={question} optional>
          <input
            className="lp-input"
            placeholder={example}
            value={data.details}
            onChange={(e) => update({ details: e.target.value })}
          />
        </Field>
      )}
    </>
  );
};

export default StepFutureGoals;
