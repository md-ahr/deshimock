import {
  authMailerConfigPatch,
  writeAuthEmailTemplateFiles,
} from "../src/auth/mailer-config";

const DEFAULT_PROJECT_REF = "ipnnqkhocgyatobemsmm";

async function main(): Promise<void> {
  const token = process.env.SUPABASE_ACCESS_TOKEN?.trim();
  const projectRef =
    process.env.SUPABASE_PROJECT_REF?.trim() ?? DEFAULT_PROJECT_REF;

  writeAuthEmailTemplateFiles();

  if (!token) {
    process.stderr.write(
      "Wrote supabase/templates/*.html. Set SUPABASE_ACCESS_TOKEN to patch hosted Auth.\n",
    );
    process.exit(0);
  }

  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/config/auth`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(authMailerConfigPatch()),
    },
  );

  if (!response.ok) {
    const body = await response.text();
    process.stderr.write(
      `Auth mailer sync failed (${response.status}): ${body}\n`,
    );
    if (response.status === 400 && body.includes("free tier")) {
      process.stderr.write(
        "Use Resend + Supabase Send Email hook (POST /api/auth/send-email). See docs/deploy-cloudflare.md.\n",
      );
    }
    process.exit(1);
  }

  process.stdout.write(
    `Updated DeshiMock auth email templates on project ${projectRef}.\n`,
  );
}

main().catch((error: unknown) => {
  process.stderr.write(`${String(error)}\n`);
  process.exit(1);
});
