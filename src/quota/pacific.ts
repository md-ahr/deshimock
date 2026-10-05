import { limits } from "../config/limits";

export function pacificDay(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function runsLeft(successfulToday: number): number {
  return Math.max(0, limits.runsPerPacificDay - successfulToday);
}
