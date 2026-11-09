import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { authEmailTemplates } from "./email-templates";
import { authMailerConfigPatch, mailerKeysForKind } from "./mailer-config";

it("maps every auth template to Supabase Management API mailer fields", () => {
  const kinds = [
    "confirmation",
    "recovery",
    "magic_link",
    "email_change",
    "invite",
    "reauthentication",
    "password_changed_notification",
    "email_changed_notification",
  ] as const;

  const patch = authMailerConfigPatch();
  for (const kind of kinds) {
    const keys = mailerKeysForKind(kind);
    expect(patch[keys.subject]).toBe(authEmailTemplates[kind].subject);
    expect(patch[keys.content]).toBe(authEmailTemplates[kind].html);
  }

  expect(patch.mailer_notifications_password_changed_enabled).toBe(true);
  expect(patch.mailer_notifications_email_changed_enabled).toBe(true);
  expect(authEmailTemplates.confirmation.subject).toBe(copy.mailConfirmSubject);
});
