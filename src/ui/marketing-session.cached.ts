import { readHasSignedInSession } from "./marketing-session.impl";

export async function hasSignedInSession(): Promise<boolean> {
  "use cache: private";
  return readHasSignedInSession();
}
