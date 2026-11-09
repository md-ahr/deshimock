import { copy } from "@/src/config/copy";
import { redact } from "@/src/config/redact";
import {
  DEFAULT_AUTH_EMAIL_FROM,
  handleSendEmailHook,
  verifySendEmailHookPayload,
} from "@/src/auth/send-email-hook";
import { supabaseHttpUrl } from "@/src/config/supabase-url";

function hookHeaders(request: Request): Record<string, string> {
  const headers: Record<string, string> = {};
  for (const [key, value] of request.headers.entries()) {
    headers[key] = value;
  }
  return headers;
}

function readAuthEmailEnv(): {
  resendApiKey: string;
  hookSecret: string;
  from: string;
  supabaseUrl: string;
} | null {
  const resendApiKey = (process.env.RESEND_API_KEY ?? "").trim();
  const hookSecret = (process.env.SEND_EMAIL_HOOK_SECRET ?? "").trim();
  const supabaseUrl =
    supabaseHttpUrl(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "") ?? "";
  if (resendApiKey === "" || hookSecret === "" || supabaseUrl === "") {
    return null;
  }
  const from = (process.env.AUTH_EMAIL_FROM ?? DEFAULT_AUTH_EMAIL_FROM).trim();
  return { resendApiKey, hookSecret, from, supabaseUrl };
}

export async function POST(request: Request): Promise<Response> {
  const env = readAuthEmailEnv();
  if (env === null) {
    return Response.json({ message: copy.runFailure }, { status: 503 });
  }

  const body = await request.text();
  let payload;
  try {
    payload = verifySendEmailHookPayload({
      body,
      headers: hookHeaders(request),
      hookSecret: env.hookSecret,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(
      redact(`send-email hook verify failed: ${message}`, [env.hookSecret]),
    );
    return Response.json({ message: "Invalid hook" }, { status: 401 });
  }

  const result = await handleSendEmailHook({
    payload,
    supabaseUrl: env.supabaseUrl,
    resendApiKey: env.resendApiKey,
    from: env.from,
  });

  if (!result.ok) {
    if (result.logMessage) {
      process.stderr.write(`${result.logMessage}\n`);
    }
    return Response.json(
      { message: copy.runFailure },
      { status: result.status },
    );
  }

  return Response.json({});
}
