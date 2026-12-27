import React from "react";
import { Choices } from "../../../forms/Fields";

const CHALLENGES = [
  ["Lack of time", "Not enough time"],
  ["Lack of motivation", "Staying motivated"],
  ["Financial constraints", "Cost"],
  ["Too many resources, not sure where to start", "Not sure where to start"],
];

const SUPPORT = [
  ["Structured Plan", "A clear plan to follow"],
  ["Study Groups", "People to learn with"],
  ["Mentorship", "Someone to guide me"],
  ["Other", "Something else"],
];

const StepChallenges = ({ data, update }) => (
  <>
    <Choices
      legend="What makes learning hardest for you?"
      name="challenge"
      options={CHALLENGES}
      value={data.learningChallenges}
      onChange={(learningChallenges) => update({ learningChallenges })}
    />
    <Choices
      legend="What would help most?"
      name="support"
      options={SUPPORT}
      value={data.supportNeeded}
      onChange={(supportNeeded) => update({ supportNeeded })}
    />
  </>
);

export default StepChallenges;
