"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/src/auth/browser";
import { copy } from "@/src/config/copy";
import { authFieldError } from "@/src/ui/auth-state";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{
    email: string | null;
    password: string | null;
  }>({ email: null, password: null });
  const [formError, setFormError] = useState<string | null>(null);
  const title = mode === "sign-in" ? copy.signInTitle : copy.signUpTitle;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fieldErrors = authFieldError({ email, password });
    setErrors(fieldErrors);
    if (fieldErrors.email || fieldErrors.password) {
      return;
    }

    setFormError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const credentials = { email: email.trim(), password };
      const result =
        mode === "sign-in"
          ? await supabase.auth.signInWithPassword(credentials)
          : await supabase.auth.signUp(credentials);

      if (result.error) {
        const message = result.error.message.replaceAll(password, "").trim();
        setFormError(message.length > 0 ? message : title);
        return;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : title;
      setFormError(message.replaceAll(password, "").trim() || title);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-4 py-8">
      <Card className="gap-6 p-6">
        <h1 className="text-xl font-semibold">{title}</h1>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => void onSubmit(event)}
        >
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
          <div className="flex flex-col gap-2">
            <Label htmlFor="password" className="font-semibold">
              Password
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
          {formError ? (
            <p role="alert" className="text-destructive text-sm">
              {formError}
            </p>
          ) : null}
          <Button type="submit">{title}</Button>
        </form>
        <Link
          href={mode === "sign-in" ? "/signup" : "/login"}
          className="text-foreground text-sm underline"
        >
          {mode === "sign-in" ? copy.signUpTitle : copy.signInTitle}
        </Link>
      </Card>
    </main>
  );
}
