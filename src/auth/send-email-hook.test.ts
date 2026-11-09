import { expect, it, vi } from "vitest";
import {
  handleSendEmailHook,
  normalizeSendEmailHookSecret,
  readNameFromUserMetadata,
} from "./send-email-hook";

it("strips the Supabase hook secret prefix", () => {
  expect(normalizeSendEmailHookSecret("v1,whsec_abc")).toBe("abc");
  expect(normalizeSendEmailHookSecret("  whsec_xyz  ")).toBe("whsec_xyz");
});

it("reads the signup name from user metadata", () => {
  expect(readNameFromUserMetadata({ name: " Karim " })).toBe(" Karim ");
  expect(readNameFromUserMetadata({ name: 1 })).toBeUndefined();
});

it("sends signup confirmation through Resend", async () => {
  const fetchImpl = vi
    .fn()
    .mockResolvedValue(
      new Response(JSON.stringify({ id: "msg_1" }), { status: 200 }),
    );

  const result = await handleSendEmailHook({
    supabaseUrl: "https://abc.supabase.co",
    resendApiKey: "re_test",
    fetchImpl,
    payload: {
      user: {
        email: "nadia@example.com",
        user_metadata: { name: "Nadia" },
      },
      email_data: {
        token: "123456",
        token_hash: "hash",
        redirect_to: "https://deshimock.drawtheme.com/auth/confirm",
        email_action_type: "signup",
        site_url: "https://deshimock.drawtheme.com",
      },
    },
  });

  expect(result).toEqual({ ok: true });
  expect(fetchImpl).toHaveBeenCalledOnce();
  const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
  const body = JSON.parse(String(init.body)) as {
    html: string;
    subject: string;
    to: string[];
  };
  expect(body.to).toEqual(["nadia@example.com"]);
  expect(body.subject).toContain("DeshiMock");
  expect(body.html).toContain("Hi Nadia.");
  expect(body.html).toContain("token=hash");
});
