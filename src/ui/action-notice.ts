import { copy } from "../config/copy";

const fieldValidation = new Set<string>([
  copy.pasteTooLarge,
  copy.tooManyTables,
  copy.unrecognizedSchema,
  copy.unreadableSchema,
  copy.badRowCount,
  copy.emailRequired,
  copy.passwordRequired,
  copy.nameRequired,
  copy.passwordMismatch,
  copy.confirmPasswordRequired,
  copy.passwordTooShort,
  copy.settingsCurrentPasswordRequired,
  copy.settingsDeleteMismatch,
  copy.settingsDeletePhrase,
]);

export type ActionToast = {
  success: (message: string) => void;
  error: (message: string) => void;
};

type ToastBus = {
  connected: ActionToast | null;
  pending: Array<{ tone: "success" | "error"; message: string }>;
};

const toastBus: ToastBus = (() => {
  const root = globalThis as typeof globalThis & {
    __deshimockToast?: ToastBus;
  };
  root.__deshimockToast ??= { connected: null, pending: [] };
  return root.__deshimockToast;
})();

export function isFieldValidation(message: string): boolean {
  return fieldValidation.has(message);
}

export function reportAction(
  tone: "success" | "error",
  message: string,
  toast: ActionToast,
): void {
  if (isFieldValidation(message)) {
    return;
  }
  toast[tone](message);
}

export function queueAction(tone: "success" | "error", message: string): void {
  if (toastBus.connected) {
    reportAction(tone, message, toastBus.connected);
    return;
  }
  toastBus.pending.push({ tone, message });
}

export function connectActionToast(toast: ActionToast): () => void {
  toastBus.connected = toast;
  const queued = toastBus.pending.splice(0);
  for (const item of queued) {
    reportAction(item.tone, item.message, toast);
  }
  // Leave the toaster connected across remounts so a refresh cannot drop a toast.
  return () => undefined;
}
