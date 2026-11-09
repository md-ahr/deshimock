import { copy } from "../config/copy";

export function generateFailureMessage(
  status: number,
  message?: string,
): string {
  if (typeof message === "string" && message.trim() !== "") {
    return message;
  }
  if (status === 429) {
    return copy.rateLimited;
  }
  if (status === 401) {
    return copy.guestSignInRequired;
  }
  return copy.runFailure;
}
