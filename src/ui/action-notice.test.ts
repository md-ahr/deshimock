import { expect, it, vi } from "vitest";

import { copy } from "../config/copy";
import {
  connectActionToast,
  isFieldValidation,
  queueAction,
  reportAction,
} from "./action-notice";

it("sends action success and error messages to toast", () => {
  const success = vi.fn();
  const error = vi.fn();

  reportAction("success", "Name saved.", { success, error });
  reportAction("error", "Your name could not be saved. Try again.", {
    success,
    error,
  });

  expect(success).toHaveBeenCalledWith("Name saved.");
  expect(error).toHaveBeenCalledWith(
    "Your name could not be saved. Try again.",
  );
  expect(success).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledTimes(1);
  expect(isFieldValidation(copy.badRowCount)).toBe(true);
  expect(isFieldValidation(copy.runFailure)).toBe(false);
});

it("does not toast field validation messages", () => {
  const success = vi.fn();
  const error = vi.fn();

  reportAction("error", copy.emailRequired, { success, error });
  reportAction("error", copy.passwordMismatch, { success, error });
  reportAction("error", copy.nameRequired, { success, error });

  expect(success).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
});

it("flushes queued action toasts once the toaster connects", () => {
  const success = vi.fn();
  const error = vi.fn();

  queueAction("success", copy.resetSent);
  queueAction("error", copy.runFailure);
  const disconnect = connectActionToast({ success, error });

  expect(success).toHaveBeenCalledWith(copy.resetSent);
  expect(error).toHaveBeenCalledWith(copy.runFailure);

  queueAction("success", copy.signedInSuccess);
  expect(success).toHaveBeenCalledWith(copy.signedInSuccess);

  disconnect();
});
