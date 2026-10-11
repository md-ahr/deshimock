export const EVENTS = {
  SIGNUP_COMPLETED: "signup_completed",
  SCHEMA_PASTED: "schema_pasted",
  GENERATION_STARTED: "generation_started",
  GENERATION_COMPLETED: "generation_completed",
  GENERATION_FAILED: "generation_failed",
  DOWNLOAD_CLICKED: "download_clicked",
  HISTORY_VIEWED: "history_viewed",
} as const;

export type AnalyticsEvent = (typeof EVENTS)[keyof typeof EVENTS];
