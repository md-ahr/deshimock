import { expect, it, vi } from "vitest";
import { sendAuthEmailWithResend } from "./send-auth-email";

it("posts a branded message to Resend", async () => {
  const fetchImpl = vi
    .fn()
    .mockResolvedValue(
      new Response(JSON.stringify({ id: "msg_1" }), { status: 200 }),
    );

  const result = await sendAuthEmailWithResend({
    apiKey: "re_test",
    from: "DeshiMock <noreply@drawtheme.com>",
    to: "user@example.com",
    subject: "Confirm your DeshiMock email",
    html: "<p>Hi</p>",
    text: "Hi",
    fetchImpl,
  });

  expect(result).toEqual({ ok: true });
  expect(fetchImpl).toHaveBeenCalledOnce();
  const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
  expect(url).toBe("https://api.resend.com/emails");
  expect(init.method).toBe("POST");
  expect(init.headers).toMatchObject({ Authorization: "Bearer re_test" });
  expect(JSON.parse(String(init.body))).toMatchObject({
    from: "DeshiMock <noreply@drawtheme.com>",
    to: ["user@example.com"],
    subject: "Confirm your DeshiMock email",
  });
});
