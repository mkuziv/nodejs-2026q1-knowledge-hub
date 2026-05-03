export const analyzePrompt = (text: string, task: string) =>
  `Task: ${task}\n\nAnalyze:\n${text}\n\nReturn structured review.`;
