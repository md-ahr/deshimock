export function dhakaDay(date: Date): string {
  return date.toLocaleDateString("en-CA", {
    timeZone: "Asia/Dhaka",
  });
}

export function dhakaResetMessage(): string {
  return "Resets at midnight Bangladesh time.";
}

export function runsLeft(successfulToday: number, limit: number): number {
  return Math.max(0, limit - successfulToday);
}
