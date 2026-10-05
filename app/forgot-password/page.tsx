import { AuthForm } from "@/components/auth-form";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  return (
    <AuthForm mode="forgot-password" expiredLink={query.error === "expired"} />
  );
}
