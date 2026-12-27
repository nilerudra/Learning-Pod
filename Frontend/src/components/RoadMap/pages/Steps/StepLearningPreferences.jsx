import React from "react";
import { Choices } from "../../../forms/Fields";

const TIMES = [
  ["<5 hours per week", "Under 5 hours"],
  ["5-10 hours per week", "5 to 10 hours"],
  ["10-20 hours per week", "10 to 20 hours"],
  ["Full-time", "Full time"],
];

const STYLES = [
  ["Visual (Videos, Infographics)", "Watching videos and pictures"],
  ["Auditory (Podcasts, Lectures)", "Listening to talks and podcasts"],
  ["Hands-on (Projects, Practice)", "Trying it myself"],
  ["Theoretical (Books, Articles)", "Reading about it"],
];

const RESOURCES = [
  "Free Online Courses",
  "YouTube Tutorials",
  "Books",
  "Hands-on Projects",
  "Group Study Sessions",
  "Mentorship",
  "University Courses",
  "Paid Bootcamps",
];

const StepLearningPreferences = ({ data, update }) => (
  <>
    <Choices
      legend="How much time do you have each week?"
      name="time"
      options={TIMES}
      value={data.timeCommitment}
      onChange={(timeCommitment) => update({ timeCommitment })}
      required
    />
    <Choices
      legend="How do you learn best?"
      name="style"
      options={STYLES}
      value={data.style}
      onChange={(style) => update({ style })}
    />
    <Choices
      legend="What would you like to use?"
      hint="Pick as many as you like."
      name="resources"
      options={RESOURCES}
      value={data.resources}
      onChange={(resources) => update({ resources })}
      multiple
    />
  </>
);

export default StepLearningPreferences;
