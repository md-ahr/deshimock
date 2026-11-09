import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { AuthEmailKind } from "./email-templates";
import { authEmailTemplates } from "./email-templates";

export type MailerKeys = {
  subject: string;
  content: string;
};

const authKinds: AuthEmailKind[] = [
  "confirmation",
  "recovery",
  "magic_link",
  "email_change",
  "invite",
  "reauthentication",
];

const notificationKinds = [
  "password_changed_notification",
  "email_changed_notification",
] as const satisfies readonly AuthEmailKind[];

const mailerFieldByKind: Record<AuthEmailKind, MailerKeys> = {
  confirmation: {
    subject: "mailer_subjects_confirmation",
    content: "mailer_templates_confirmation_content",
  },
  recovery: {
    subject: "mailer_subjects_recovery",
    content: "mailer_templates_recovery_content",
  },
  magic_link: {
    subject: "mailer_subjects_magic_link",
    content: "mailer_templates_magic_link_content",
  },
  email_change: {
    subject: "mailer_subjects_email_change",
    content: "mailer_templates_email_change_content",
  },
  invite: {
    subject: "mailer_subjects_invite",
    content: "mailer_templates_invite_content",
  },
  reauthentication: {
    subject: "mailer_subjects_reauthentication",
    content: "mailer_templates_reauthentication_content",
  },
  password_changed_notification: {
    subject: "mailer_subjects_password_changed_notification",
    content: "mailer_templates_password_changed_notification_content",
  },
  email_changed_notification: {
    subject: "mailer_subjects_email_changed_notification",
    content: "mailer_templates_email_changed_notification_content",
  },
};

export function mailerKeysForKind(kind: AuthEmailKind): MailerKeys {
  return mailerFieldByKind[kind];
}

export type AuthMailerConfigPatch = Record<string, string | boolean>;

export function authMailerConfigPatch(): AuthMailerConfigPatch {
  const patch: AuthMailerConfigPatch = {
    mailer_notifications_password_changed_enabled: true,
    mailer_notifications_email_changed_enabled: true,
  };

  for (const kind of authKinds) {
    const keys = mailerKeysForKind(kind);
    patch[keys.subject] = authEmailTemplates[kind].subject;
    patch[keys.content] = authEmailTemplates[kind].html;
  }

  for (const kind of notificationKinds) {
    const keys = mailerKeysForKind(kind);
    patch[keys.subject] = authEmailTemplates[kind].subject;
    patch[keys.content] = authEmailTemplates[kind].html;
  }

  return patch;
}

export function writeAuthEmailTemplateFiles(rootDir = process.cwd()): void {
  for (const kind of Object.keys(authEmailTemplates) as AuthEmailKind[]) {
    writeFileSync(
      join(rootDir, `supabase/templates/${kind}.html`),
      authEmailTemplates[kind].html,
    );
  }
}
