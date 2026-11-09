import { copy } from "../config/copy";

export type AuthEmailKind =
  | "confirmation"
  | "recovery"
  | "magic_link"
  | "email_change"
  | "invite"
  | "reauthentication"
  | "password_changed_notification"
  | "email_changed_notification";

export type AuthEmailTemplate = {
  subject: string;
  html: string;
};

const greeting =
  "{{ if .Data.name }}Hi {{ .Data.name }}.{{ else }}Hi.{{ end }}";

function mailHtml(input: {
  title: string;
  intro: string;
  action?: { href: string; label: string };
  code?: string;
  footer: string;
}): string {
  const action = input.action
    ? `<tr><td style="padding:8px 24px 20px;"><a href="${input.action.href}" style="display:inline-block;background:#34d399;color:#052e16;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:600;text-decoration:none;padding:12px 20px;border-radius:6px;">${input.action.label}</a></td></tr>`
    : "";
  const code = input.code
    ? `<tr><td style="padding:8px 24px 16px;font-family:Arial,Helvetica,sans-serif;font-size:28px;font-weight:600;letter-spacing:4px;color:#34d399;">${input.code}</td></tr>`
    : "";
  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background:#0a0a0a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0a0a0a;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="480" cellspacing="0" cellpadding="0" style="max-width:480px;width:100%;background:#111111;border:1px solid #27272a;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="height:4px;line-height:4px;background:#34d399;font-size:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:24px 24px 4px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:600;letter-spacing:0.02em;color:#fafafa;">${copy.productName}</td>
          </tr>
          <tr>
            <td style="padding:0 24px 8px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.4;color:#71717a;">Bangladesh mock data from SQL or Prisma</td>
          </tr>
          <tr>
            <td style="padding:8px 24px 0;font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:600;color:#fafafa;">${input.title}</td>
          </tr>
          <tr>
            <td style="padding:12px 24px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#a1a1aa;">${input.intro}</td>
          </tr>
          ${action}${code}
          <tr>
            <td style="padding:0 24px 24px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#a1a1aa;">${input.footer}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

export const authEmailTemplates: Record<AuthEmailKind, AuthEmailTemplate> = {
  confirmation: {
    subject: copy.mailConfirmSubject,
    html: mailHtml({
      title: copy.mailConfirmSubject,
      intro: `${greeting} ${copy.mailConfirmHelp}`,
      action: {
        href: "{{ .ConfirmationURL }}",
        label: copy.mailConfirmAction,
      },
      footer: copy.mailIgnoreUnrequested,
    }),
  },
  recovery: {
    subject: copy.mailRecoverySubject,
    html: mailHtml({
      title: copy.mailRecoverySubject,
      intro: `${greeting} ${copy.mailRecoveryHelp}`,
      action: {
        href: "{{ .ConfirmationURL }}",
        label: copy.mailRecoveryAction,
      },
      footer: copy.mailIgnoreUnrequested,
    }),
  },
  magic_link: {
    subject: copy.mailMagicLinkSubject,
    html: mailHtml({
      title: copy.mailMagicLinkSubject,
      intro: `${greeting} ${copy.mailMagicHelp}`,
      action: {
        href: "{{ .ConfirmationURL }}",
        label: copy.mailMagicAction,
      },
      footer: copy.mailIgnoreUnrequested,
    }),
  },
  email_change: {
    subject: copy.mailEmailChangeSubject,
    html: mailHtml({
      title: copy.mailEmailChangeSubject,
      intro: `${greeting} ${copy.mailEmailChangeHelp} {{ .NewEmail }}`,
      action: {
        href: "{{ .ConfirmationURL }}",
        label: copy.mailEmailChangeAction,
      },
      footer: copy.mailIgnoreUnrequested,
    }),
  },
  invite: {
    subject: copy.mailInviteSubject,
    html: mailHtml({
      title: copy.mailInviteSubject,
      intro: `${greeting} ${copy.mailInviteHelp}`,
      action: {
        href: "{{ .ConfirmationURL }}",
        label: copy.mailInviteAction,
      },
      footer: copy.mailIgnoreUnrequested,
    }),
  },
  reauthentication: {
    subject: copy.mailReauthSubject,
    html: mailHtml({
      title: "Your DeshiMock code",
      intro: `${greeting} ${copy.mailReauthHelp}`,
      code: "{{ .Token }}",
      footer: copy.mailIgnoreUnrequested,
    }),
  },
  password_changed_notification: {
    subject: copy.mailPasswordChangedSubject,
    html: mailHtml({
      title: copy.mailPasswordChangedSubject,
      intro: `${greeting} ${copy.mailPasswordChangedHelp}`,
      footer: copy.mailIgnoreUnrequested,
    }),
  },
  email_changed_notification: {
    subject: copy.mailEmailChangedSubject,
    html: mailHtml({
      title: copy.mailEmailChangedSubject,
      intro: `${greeting} ${copy.mailEmailChangedHelp} {{ .OldEmail }} → {{ .Email }}`,
      footer: copy.mailIgnoreUnrequested,
    }),
  },
};
