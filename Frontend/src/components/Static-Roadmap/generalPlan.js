import TOPICS from "../../../topics.json";

// A plan that suits any topic, shown when AI can't write a specific one
export function generalPlan(topic, field) {
  const nextTopics = (TOPICS[field] ?? []).filter((name) => name !== topic).slice(0, 3);

  const phases = [
    {
      phaseName: "First steps: Get to know it (week 1)",
      description: "Find out what it’s about before you go deep.",
      actionableSteps: [
        `**Get the big picture**: Watch one short beginner video or read one introduction to “${topic}”.`,
        "**Learn the words**: Write down five to ten new terms and explain each in your own words.",
        "**Note your questions**: List three things you want to understand or be able to do.",
      ],
    },
    {
      phaseName: "Beginner: Build your understanding (weeks 2 to 4)",
      description: "A little and often works better than one long session.",
      actionableSteps: [
        "**Follow one course or book**: Choose one and finish it before you add another.",
        "**Look at real examples**: Find three good ones and note what they have in common.",
        "**Explain it to someone**: The parts you struggle to explain are the parts to go over again.",
      ],
    },
    {
      phaseName: "Growing: Put it to use (month 2)",
      description: "Using what you know is what makes it stick.",
      actionableSteps: [
        "**Do a small project**: Pick something you can finish in a week or two, such as a practice piece, a demonstration or a short write-up.",
        "**Get feedback**: Share it with your pod or someone with more experience.",
        "**Check your progress**: Go back to your three questions and answer them.",
      ],
    },
  ];

  if (nextTopics.length) {
    phases.push({
      phaseName: `Next: More of ${field} (month 3 onwards)`,
      description: "Pick whichever interests you most.",
      actionableSteps: nextTopics,
    });
  }

  return { general: true, phases };
}
