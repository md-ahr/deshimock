export type SendAuthEmailInput = {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  fetchImpl?: typeof fetch;
};

export type SendAuthEmailResult =
  { ok: true } | { ok: false; status?: number; message: string };

export async function sendAuthEmailWithResend(
  input: SendAuthEmailInput,
): Promise<SendAuthEmailResult> {
  const fetchImpl = input.fetchImpl ?? fetch;
  const response = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${input.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: input.from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    return { ok: false, status: response.status, message: body };
  }

  return { ok: true };
}
