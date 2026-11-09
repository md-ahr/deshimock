import { expect, it } from "vitest";
import { copy } from "../config/copy";
import {
  authEmailKindFromActionType,
  buildAuthVerifyUrl,
  renderAuthEmailFromHook,
} from "./send-email-render";

it("maps Supabase send-email hook actions to DeshiMock templates", () => {
  expect(authEmailKindFromActionType("signup")).toBe("confirmation");
  expect(authEmailKindFromActionType("recovery")).toBe("recovery");
  expect(authEmailKindFromActionType("magiclink")).toBe("magic_link");
  expect(authEmailKindFromActionType("email_change")).toBe("email_change");
  expect(authEmailKindFromActionType("invite")).toBe("invite");
  expect(authEmailKindFromActionType("reauthentication")).toBe(
    "reauthentication",
  );
  expect(authEmailKindFromActionType("unknown")).toBeNull();
});

it("builds the GoTrue verify link from hook email_data", () => {
  expect(
    buildAuthVerifyUrl({
      supabaseUrl: "https://abc.supabase.co",
      tokenHash: "hash123",
      emailActionType: "signup",
      redirectTo: "https://deshimock.drawtheme.com/auth/confirm",
    }),
  ).toBe(
    "https://abc.supabase.co/auth/v1/verify?token=hash123&type=signup&redirect_to=https%3A%2F%2Fdeshimock.drawtheme.com%2Fauth%2Fconfirm",
  );
});

it("renders branded confirmation html with a personalized greeting", () => {
  const mail = renderAuthEmailFromHook({
    kind: "confirmation",
    name: "Nadia",
    confirmationUrl:
      "https://abc.supabase.co/auth/v1/verify?token=x&type=signup&redirect_to=%2F",
  });
  expect(mail.subject).toBe(copy.mailConfirmSubject);
  expect(mail.html).toContain("Hi Nadia.");
  expect(mail.html).toContain("token=x");
  expect(mail.html).not.toContain("{{ .ConfirmationURL }}");
  expect(mail.html).not.toContain("Supabase");
});

it("renders reauthentication with token in subject and body", () => {
  const mail = renderAuthEmailFromHook({
    kind: "reauthentication",
    token: "123456",
  });
  expect(mail.subject).toBe("123456 is your DeshiMock code");
  expect(mail.html).toContain("123456");
});
