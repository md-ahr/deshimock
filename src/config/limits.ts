/** App caps and tier quotas. */
export const quotaTiers = {
  free: {
    runsPerDay: 50,
    maxRowsPerTable: 1000,
  },
  paid: {
    runsPerDay: 500,
    maxRowsPerTable: 10_000,
  },
} as const;

export type QuotaTier = keyof typeof quotaTiers;

/** Lifetime cap for unsigned workbench trials (tracked via signed cookie). */
export const guestQuota = {
  maxRuns: 5,
  maxRowsPerTable: quotaTiers.free.maxRowsPerTable,
} as const;

export const validationLimits = {
  maxSchemaBytes: 100 * 1024,
  maxTables: 20,
  maxColumnsPerTable: 50,
  maxRowsPerRequest: 10_000,
  parseTimeoutMs: 5000,
  maxRequestBodyBytes: 1024 * 1024,
} as const;

export const limits = {
  maxSchemaBytes: validationLimits.maxSchemaBytes,
  maxTables: validationLimits.maxTables,
  maxColumnsPerTable: validationLimits.maxColumnsPerTable,
  defaultRows: 20,
  maxRows: validationLimits.maxRowsPerRequest,
  geminiAbortMs: 30_000,
  runBudgetMs: 180_000,
  maxOutputTokens: 8192,
  model: "gemini-2.0-flash-lite",
  temperature: 0,
  thinkingLevel: "minimal",
  glmModel: "glm-5.3-flash",
  glmBaseUrl: "https://api.z.ai/api/coding/paas/v4",
  glmAbortMs: 30_000,
  glmAbortBaseMs: 20_000,
  glmAbortPerRowMs: 1_000,
  glmAbortMaxMs: 120_000,
  glmMaxOutputTokens: 8192,
  glmTemperature: 0,
  generationInflightTtlSeconds: 150,
  rateLimit: {
    generatePerMinute: 10,
    authPerMinute: 5,
    apiPerMinute: 60,
    windowMs: 60_000,
  },
} as const;
