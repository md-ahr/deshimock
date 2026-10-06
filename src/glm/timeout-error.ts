export function isModelTimeoutError(error: unknown): boolean {
  if (error instanceof DOMException && error.name === "TimeoutError") {
    return true;
  }
  if (error instanceof Error && error.name === "TimeoutError") {
    return true;
  }
  if (
    error instanceof Error &&
    error.message.includes("aborted due to timeout")
  ) {
    return true;
  }
  return false;
}
