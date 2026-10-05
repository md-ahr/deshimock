export const limits = {
  maxSchemaBytes: 102_400,
  maxTables: 8,
  defaultRows: 20,
  maxRows: 100,
  runsPerPacificDay: 20,
  geminiAbortMs: 30_000,
  runBudgetMs: 8_000,
  maxOutputTokens: 8192,
  model: "gemini-3-flash-preview",
  temperature: 0,
  thinkingLevel: "minimal",
} as const;
