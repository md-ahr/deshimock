import { copy } from "../config/copy";

export function historyBackLink(): { href: string; label: string } {
  return { href: "/history", label: copy.historyBack };
}
