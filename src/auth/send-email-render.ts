import type { AuthEmailKind } from "./email-templates";
import { authEmailTemplates } from "./email-templates";

const GREETING_PATTERN =
  /\{\{ if \.Data\.name \}\}Hi \{\{ \.Data\.name \}\}\.\{\{ else \}\}Hi\.\{\{ end \}\}/g;

const actionToKind: Record<string, AuthEmailKind> = {
  signup: "confirmation",
  recovery: "recovery",
  magiclink: "magic_link",
  email_change: "email_change",
  invite: "invite",
  reauthentication: "reauthentication",
};

export function authEmailKindFromActionType(
  emailActionType: string,
): AuthEmailKind | null {
  return actionToKind[emailActionType] ?? null;
}

export function buildAuthVerifyUrl(input: {
  supabaseUrl: string;
  tokenHash: string;
  emailActionType: string;
  redirectTo: string;
}): string {
  const base = input.supabaseUrl.replace(/\/$/, "");
  const params = new URLSearchParams({
    token: input.tokenHash,
    type: input.emailActionType,
    redirect_to: input.redirectTo,
  });
  return `${base}/auth/v1/verify?${params.toString()}`;
}

export type RenderAuthEmailInput = {
  kind: AuthEmailKind;
  name?: string | null;
  confirmationUrl?: string;
  token?: string;
  newEmail?: string;
};

export type RenderedAuthEmail = {
  subject: string;
  html: string;
  text: string;
};

function greeting(name: string | null | undefined): string {
  const trimmed = name?.trim();
  return trimmed ? `Hi ${trimmed}.` : "Hi.";
}

export function renderAuthEmailFromHook(
  input: RenderAuthEmailInput,
): RenderedAuthEmail {
  const template = authEmailTemplates[input.kind];
  let subject = template.subject;
  let html = template.html.replace(GREETING_PATTERN, greeting(input.name));

  if (input.confirmationUrl) {
    html = html.replaceAll("{{ .ConfirmationURL }}", input.confirmationUrl);
  }
  if (input.newEmail) {
    html = html.replaceAll("{{ .NewEmail }}", input.newEmail);
  }
  if (input.token) {
    html = html.replaceAll("{{ .Token }}", input.token);
    subject = subject.replaceAll("{{ .Token }}", input.token);
  }

  return {
    subject,
    html,
    text: plainAuthEmailText({
      subject,
      confirmationUrl: input.confirmationUrl,
      token: input.token,
    }),
  };
}

function plainAuthEmailText(input: {
  subject: string;
  confirmationUrl?: string;
  token?: string;
}): string {
  if (input.confirmationUrl) {
    return `${input.subject}\n\nOpen this link to continue:\n${input.confirmationUrl}`;
  }
  if (input.token) {
    return `${input.subject}\n\nYour verification code: ${input.token}`;
  }
  return input.subject;
}
