import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { authEmailTemplates } from "./email-templates";

it("brands every auth email as DeshiMock and keeps GoTrue links", () => {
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

  for (const kind of kinds) {
    const mail = authEmailTemplates[kind];
    expect(mail.subject).toContain(copy.productName);
    expect(mail.html).toContain(copy.productName);
    expect(mail.html.toLowerCase()).not.toContain("supabase");
    expect(mail.html).toContain("#0a0a0a");
    expect(mail.html).toContain("#34d399");
    expect(readFileSync(`supabase/templates/${kind}.html`, "utf8")).toBe(
      mail.html,
    );
  }

  expect(authEmailTemplates.confirmation.subject).toBe(copy.mailConfirmSubject);
  expect(authEmailTemplates.confirmation.html).toContain(
    "{{ .ConfirmationURL }}",
  );
  expect(authEmailTemplates.confirmation.html).toContain("{{ if .Data.name }}");
  expect(authEmailTemplates.recovery.html).toContain("{{ .ConfirmationURL }}");
  expect(authEmailTemplates.recovery.html).toContain(
    copy.mailIgnoreUnrequested,
  );
  expect(authEmailTemplates.magic_link.html).toContain(
    "{{ .ConfirmationURL }}",
  );
  expect(authEmailTemplates.email_change.html).toContain("{{ .NewEmail }}");
  expect(authEmailTemplates.reauthentication.html).toContain("{{ .Token }}");
  expect(authEmailTemplates.email_changed_notification.html).toContain(
    "{{ .OldEmail }}",
  );
});
