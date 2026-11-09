import { Webhook } from "standardwebhooks";
import { redact } from "../config/redact";
import { sendAuthEmailWithResend } from "./send-auth-email";
import {
  authEmailKindFromActionType,
  buildAuthVerifyUrl,
  renderAuthEmailFromHook,
} from "./send-email-render";

export const DEFAULT_AUTH_EMAIL_FROM = "DeshiMock <noreply@drawtheme.com>";

export type SendEmailHookUser = {
  email: string;
  user_metadata?: Record<string, unknown>;
};

export type SendEmailHookEmailData = {
  token: string;
  token_hash: string;
  redirect_to: string;
  email_action_type: string;
  site_url: string;
};

export type SendEmailHookPayload = {
  user: SendEmailHookUser;
  email_data: SendEmailHookEmailData;
};

export function normalizeSendEmailHookSecret(raw: string): string {
  return raw.trim().replace(/^v1,whsec_/, "");
}

export function readNameFromUserMetadata(
  metadata: Record<string, unknown> | undefined,
): string | undefined {
  const name = metadata?.name;
  return typeof name === "string" ? name : undefined;
}

export function verifySendEmailHookPayload(input: {
  body: string;
  headers: Record<string, string>;
  hookSecret: string;
}): SendEmailHookPayload {
  const wh = new Webhook(normalizeSendEmailHookSecret(input.hookSecret));
  return wh.verify(input.body, input.headers) as SendEmailHookPayload;
}

export type HandleSendEmailHookInput = {
  payload: SendEmailHookPayload;
  supabaseUrl: string;
  resendApiKey: string;
  from?: string;
  fetchImpl?: typeof fetch;
};

export type HandleSendEmailHookResult =
  { ok: true } | { ok: false; status: number; logMessage: string };

export async function handleSendEmailHook(
  input: HandleSendEmailHookInput,
): Promise<HandleSendEmailHookResult> {
  const kind = authEmailKindFromActionType(
    input.payload.email_data.email_action_type,
  );
  if (kind === null) {
    return {
      ok: false,
      status: 422,
      logMessage: `unsupported email_action_type=${input.payload.email_data.email_action_type}`,
    };
  }

  const { email_data: emailData, user } = input.payload;
  const confirmationUrl =
    kind === "reauthentication"
      ? undefined
      : buildAuthVerifyUrl({
          supabaseUrl: input.supabaseUrl,
          tokenHash: emailData.token_hash,
          emailActionType: emailData.email_action_type,
          redirectTo: emailData.redirect_to,
        });

  const rendered = renderAuthEmailFromHook({
    kind,
    name: readNameFromUserMetadata(user.user_metadata),
    confirmationUrl,
    token: kind === "reauthentication" ? emailData.token : undefined,
    newEmail: kind === "email_change" ? user.email : undefined,
  });

  const sent = await sendAuthEmailWithResend({
    apiKey: input.resendApiKey,
    from: input.from ?? DEFAULT_AUTH_EMAIL_FROM,
    to: user.email,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    fetchImpl: input.fetchImpl,
  });

  if (!sent.ok) {
    return {
      ok: false,
      status: 502,
      logMessage: redact(sent.message, [input.resendApiKey]),
    };
  }

  return { ok: true };
}
