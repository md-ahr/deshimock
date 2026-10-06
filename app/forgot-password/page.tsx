import { AuthForm } from "@/components/auth-form";

export default function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return <AuthForm mode="forgot-password" query={searchParams} />;
}
