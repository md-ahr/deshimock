"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, use, useEffect, useState, type FormEvent } from "react";

import { notifyAction } from "@/components/notify-action";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/src/auth/browser";
import { recoveryRedirect } from "@/src/auth/recovery";
import { copy } from "@/src/config/copy";
import {
  authFieldError,
  resetCooldownSeconds,
  resetPasswordError,
  signUpCredentials,
} from "@/src/ui/auth-state";

type AuthMode = "sign-in" | "sign-up" | "forgot-password" | "reset-password";

function formTitle(mode: AuthMode): string {
  if (mode === "sign-up") return copy.signUpTitle;
  if (mode === "forgot-password") return copy.resetPasswordTitle;
  if (mode === "reset-password") return copy.newPasswordTitle;
  return copy.signInTitle;
}

function submitLabel(mode: AuthMode, title: string): string {
  if (mode === "forgot-password") return copy.sendResetLink;
  if (mode === "reset-password") return copy.updatePassword;
  return title;
}

export function AuthForm({
  mode,
  expiredLink = false,
  query,
}: {
  mode: AuthMode;
  expiredLink?: boolean;
  query?: Promise<{ error?: string }>;
}) {
  if (query === undefined) {
    return <AuthFormFields mode={mode} expiredLink={expiredLink} />;
  }
  return (
    <Suspense fallback={<AuthFormFields mode={mode} expiredLink={false} />}>
      <AuthFormFromQuery mode={mode} query={query} />
    </Suspense>
  );
}

function AuthFormFromQuery({
  mode,
  query,
}: {
  mode: AuthMode;
  query: Promise<{ error?: string }>;
}) {
  const params = use(query);
  return (
    <AuthFormFields mode={mode} expiredLink={params.error === "expired"} />
  );
}

function AuthFormFields({
  mode,
  expiredLink = false,
}: {
  mode: AuthMode;
  expiredLink?: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{
    name: string | null;
    email: string | null;
    password: string | null;
    confirm: string | null;
  }>({ name: null, email: null, password: null, confirm: null });
  const [cooldown, setCooldown] = useState<number | null>(null);
  const title = formTitle(mode);
  const footer =
    mode === "reset-password"
      ? null
      : mode === "sign-in"
        ? {
            href: "/signup",
            prompt: copy.needAccount,
            link: copy.signUpTitle,
          }
        : {
            href: "/login",
            prompt: copy.hasAccount,
            link: copy.signInTitle,
          };

  useEffect(() => {
    if (cooldown === null) {
      return;
    }
    const timer = window.setTimeout(() => {
      setCooldown((current) =>
        current === null || current <= 1 ? null : current - 1,
      );
    }, 1000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [cooldown]);

  useEffect(() => {
    if (expiredLink) {
      notifyAction("error", copy.resetExpired);
    }
  }, [expiredLink]);

  function noteResetError(message: string) {
    const wait = resetCooldownSeconds(message);
    if (wait !== null) {
      setCooldown(wait);
      return;
    }
    setCooldown(null);
    notifyAction("error", message.trim() || title);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "forgot-password") {
      if (cooldown !== null) {
        return;
      }
      const fieldErrors = authFieldError({ mode, email, password });
      setErrors((current) => ({ ...current, ...fieldErrors, confirm: null }));
      if (fieldErrors.email) {
        return;
      }

      try {
        const supabase = createSupabaseBrowserClient();
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: recoveryRedirect(window.location.origin) },
        );
        if (error) {
          noteResetError(error.message);
          return;
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : title;
        noteResetError(message);
        return;
      }

      notifyAction("success", copy.resetSent);
      return;
    }

    if (mode === "reset-password") {
      const fieldErrors = resetPasswordError({ password, confirm });
      setErrors((current) => ({
        ...current,
        password: fieldErrors.password,
        confirm: fieldErrors.confirm,
      }));
      if (fieldErrors.password || fieldErrors.confirm) {
        return;
      }

      try {
        const supabase = createSupabaseBrowserClient();
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          const message = error.message.replaceAll(password, "").trim();
          notifyAction("error", message.length > 0 ? message : title);
          return;
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : title;
        notifyAction("error", message.replaceAll(password, "").trim() || title);
        return;
      }

      notifyAction("success", copy.settingsPasswordSaved);
      router.push("/");
      router.refresh();
      return;
    }

    const fieldErrors = authFieldError({ mode, name, email, password });
    setErrors((current) => ({ ...current, ...fieldErrors, confirm: null }));
    if (fieldErrors.name || fieldErrors.email || fieldErrors.password) {
      return;
    }

    try {
      const supabase = createSupabaseBrowserClient();
      const result =
        mode === "sign-in"
          ? await supabase.auth.signInWithPassword({
              email: email.trim(),
              password,
            })
          : await supabase.auth.signUp(
              signUpCredentials({ name, email, password }),
            );

      if (result.error) {
        const message = result.error.message.replaceAll(password, "").trim();
        notifyAction("error", message.length > 0 ? message : title);
        return;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : title;
      notifyAction("error", message.replaceAll(password, "").trim() || title);
      return;
    }

    notifyAction(
      "success",
      mode === "sign-up" ? copy.signedUpSuccess : copy.signedInSuccess,
    );
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-border flex items-center justify-between border-b px-4 py-4">
        <p className="text-base font-semibold tracking-tight">
          {copy.productName}
        </p>
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8">
        <Card className="gap-6 p-6">
          <h1 className="text-xl font-semibold">{title}</h1>
          {mode === "forgot-password" ? (
            <p className="text-muted-foreground text-base">
              {copy.resetPasswordHelp}
            </p>
          ) : null}
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => void onSubmit(event)}
          >
            {mode === "sign-up" ? (
              <div className="flex flex-col gap-2">
                <Label htmlFor="name" className="font-semibold">
                  Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  aria-invalid={errors.name !== null}
                  onChange={(event) => {
                    setName(event.target.value);
                  }}
                />
                {errors.name ? (
                  <p role="alert" className="text-destructive text-sm">
                    {errors.name}
                  </p>
                ) : null}
              </div>
            ) : null}
            {mode === "reset-password" ? null : (
              <div className="flex flex-col gap-2">
                <Label htmlFor="email" className="font-semibold">
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  aria-invalid={errors.email !== null}
                  onChange={(event) => {
                    setEmail(event.target.value);
                  }}
                />
                {errors.email ? (
                  <p role="alert" className="text-destructive text-sm">
                    {errors.email}
                  </p>
                ) : null}
              </div>
            )}
            {mode === "forgot-password" ? null : (
              <div className="flex flex-col gap-2">
                <Label htmlFor="password" className="font-semibold">
                  {mode === "reset-password" ? "New password" : "Password"}
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={
                    mode === "sign-in" ? "current-password" : "new-password"
                  }
                  value={password}
                  aria-invalid={errors.password !== null}
                  onChange={(event) => {
                    setPassword(event.target.value);
                  }}
                />
                {errors.password ? (
                  <p role="alert" className="text-destructive text-sm">
                    {errors.password}
                  </p>
                ) : null}
              </div>
            )}
            {mode === "reset-password" ? (
              <div className="flex flex-col gap-2">
                <Label htmlFor="confirm-password" className="font-semibold">
                  Confirm password
                </Label>
                <Input
                  id="confirm-password"
                  name="confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  aria-invalid={errors.confirm !== null}
                  onChange={(event) => {
                    setConfirm(event.target.value);
                  }}
                />
                {errors.confirm ? (
                  <p role="alert" className="text-destructive text-sm">
                    {errors.confirm}
                  </p>
                ) : null}
              </div>
            ) : null}
            {cooldown !== null ? (
              <p className="text-center text-sm">
                {copy.resetCooldown(cooldown)}
              </p>
            ) : null}
            <Button type="submit" disabled={cooldown !== null}>
              {submitLabel(mode, title)}
            </Button>
          </form>
          {mode === "sign-in" ? (
            <p className="text-center text-sm">
              <Link
                href="/forgot-password"
                className="text-foreground underline"
              >
                {copy.forgotPassword}
              </Link>
            </p>
          ) : null}
          {footer ? (
            <p className="text-muted-foreground text-center text-sm">
              {footer.prompt}{" "}
              <Link href={footer.href} className="text-foreground underline">
                {footer.link}
              </Link>
            </p>
          ) : null}
        </Card>
      </main>
    </div>
  );
}
