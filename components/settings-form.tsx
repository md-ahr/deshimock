"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import { notifyAction } from "@/components/notify-action";
import { applyAppearance, useAppearance } from "@/components/theme-toggle";
import { PasswordInput } from "@/components/password-input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/src/auth/browser";
import { copy } from "@/src/config/copy";
import type { ProfileFields } from "@/src/ui/profile";
import { isFieldValidation } from "@/src/ui/action-notice";
import {
  ACCOUNT_UPDATED_EVENT,
  deleteAccountConfirmed,
  deleteAccountDialog,
  passwordChangeError,
  profileNameError,
  settingsSections,
  THEME_EVENT,
  type Appearance,
  type SettingsSection,
} from "@/src/ui/settings";
import { cn } from "cn";

function Alert({
  message,
  alertRef,
}: {
  message: string;
  alertRef?: { current: HTMLParagraphElement | null };
}) {
  return (
    <p
      ref={alertRef}
      role="alert"
      tabIndex={-1}
      className="text-destructive text-sm"
    >
      {message}
    </p>
  );
}

function initials(name: string): string {
  const parts = name.split(/\s+/).filter((part) => part !== "");
  const first = parts[0]?.slice(0, 1) ?? "";
  const last =
    parts.length > 1 ? (parts[parts.length - 1]?.slice(0, 1) ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

function Section({
  title,
  helper,
  children,
}: {
  title: string;
  helper: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex max-w-xl flex-col gap-2">
        <h2 className="text-xl font-semibold" tabIndex={-1}>
          {title}
        </h2>
        <p className="text-muted-foreground text-base">{helper}</p>
      </div>
      {children}
    </section>
  );
}

function FormActions({ children }: { children: ReactNode }) {
  return (
    <div className="border-border flex flex-wrap items-center justify-end gap-3 border-t pt-4">
      {children}
    </div>
  );
}

async function responseMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown };
    return typeof body.message === "string" && body.message.trim() !== ""
      ? body.message
      : fallback;
  } catch {
    return fallback;
  }
}

function ThemeChoice({
  label,
  swatchClass,
  pressed,
  onSelect,
}: {
  label: string;
  swatchClass: string;
  pressed: boolean;
  onSelect: () => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={pressed}
      className={cn(
        "h-auto w-full justify-start gap-3 px-3 py-3",
        pressed && "bg-muted font-semibold",
      )}
      onClick={onSelect}
    >
      <span
        aria-hidden
        className={cn(
          "border-border size-8 shrink-0 rounded-md border",
          swatchClass,
        )}
      />
      {label}
    </Button>
  );
}

export function SettingsForm({
  fields,
  appearance,
}: {
  fields: ProfileFields | null;
  appearance?: Appearance;
}) {
  const liveAppearance = useAppearance();
  const router = useRouter();
  const [theme, setTheme] = useState(appearance ?? liveAppearance);
  const [section, setSection] = useState<SettingsSection["id"]>(
    fields ? "profile" : "appearance",
  );
  const active = fields ? section : "appearance";

  function chooseTheme(next: Appearance) {
    setTheme(next);
    applyAppearance(next);
  }

  useEffect(() => {
    function sync(event: Event) {
      if (
        event instanceof CustomEvent &&
        (event.detail === "dark" || event.detail === "light")
      ) {
        setTheme(event.detail);
      }
    }
    window.addEventListener(THEME_EVENT, sync);
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
    };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {fields ? (
        <div className="border-border flex items-center gap-4 border-b pb-6">
          <span
            aria-hidden
            className="bg-muted text-foreground flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
          >
            {initials(fields.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold">{fields.name}</p>
            <p className="text-muted-foreground text-sm break-all">
              {fields.email ?? copy.profileValueMissing}
            </p>
          </div>
        </div>
      ) : null}
      <div className="grid items-start gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav
          aria-label={copy.settingsTitle}
          className="flex flex-wrap gap-1 lg:w-full lg:flex-col"
        >
          {settingsSections().map((item) => {
            const selected = item.id === active;
            const unavailable = !fields && item.id !== "appearance";
            return (
              <button
                key={item.id}
                type="button"
                disabled={unavailable}
                aria-current={selected ? "true" : undefined}
                className={cn(
                  "focus-visible:ring-ring/50 rounded-md px-3 py-2 text-left text-sm outline-none focus-visible:ring-3 disabled:opacity-50 lg:w-full",
                  selected
                    ? "bg-muted text-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground",
                  item.id === "delete" &&
                    "text-destructive hover:text-destructive",
                  item.id === "delete" && selected && "bg-destructive/10",
                )}
                onClick={() => {
                  setSection(item.id);
                }}
              >
                {item.title}
              </button>
            );
          })}
        </nav>
        <div className="bg-card border-border rounded-xl border p-6">
          {active === "profile" && fields ? (
            <ProfileSection fields={fields} />
          ) : null}
          {active === "password" && fields ? (
            <PasswordSection email={fields.email} />
          ) : null}
          {active === "appearance" ? (
            <Section
              title={copy.settingsAppearanceTitle}
              helper={copy.settingsAppearanceHelper}
            >
              <div
                role="group"
                aria-label={copy.settingsAppearanceTitle}
                className="grid gap-3 sm:grid-cols-2"
              >
                <ThemeChoice
                  label={copy.settingsDark}
                  swatchClass="bg-[#0a0a0a]"
                  pressed={theme === "dark"}
                  onSelect={() => {
                    chooseTheme("dark");
                  }}
                />
                <ThemeChoice
                  label={copy.settingsLight}
                  swatchClass="bg-[#fafafa]"
                  pressed={theme === "light"}
                  onSelect={() => {
                    chooseTheme("light");
                  }}
                />
              </div>
            </Section>
          ) : null}
          {active === "delete" && fields ? (
            <DeleteSection
              email={fields.email}
              onDeleted={() => {
                router.push("/login");
                router.refresh();
              }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ProfileSection({ fields }: { fields: ProfileFields }) {
  const router = useRouter();
  const [name, setName] = useState(fields.name);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const alertRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (error) {
      alertRef.current?.focus();
    }
  }, [error]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = profileNameError(name);
    if (invalid) {
      setError(invalid);
      return;
    }

    setError(null);
    setPending(true);
    try {
      const response = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      if (!response.ok) {
        const message = await responseMessage(
          response,
          copy.settingsSaveFailed,
        );
        if (isFieldValidation(message)) {
          setError(message);
        } else {
          notifyAction("error", message);
        }
        return;
      }
      notifyAction("success", copy.settingsNameSaved);
      window.dispatchEvent(new Event(ACCOUNT_UPDATED_EVENT));
      router.refresh();
    } catch {
      notifyAction("error", copy.settingsSaveFailed);
    } finally {
      setPending(false);
    }
  }

  return (
    <Section
      title={copy.settingsProfileTitle}
      helper={copy.settingsProfileHelper}
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={onSubmit}
        aria-busy={pending}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-name" className="font-semibold">
            {copy.profileNameLabel}
          </Label>
          <Input
            id="settings-name"
            name="name"
            autoComplete="name"
            placeholder={copy.placeholderName}
            value={name}
            aria-invalid={error !== null}
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold">
            {copy.profileEmailLabel}
          </span>
          <p className="text-sm break-all">
            {fields.email ?? copy.profileValueMissing}
          </p>
        </div>
        {error ? <Alert message={error} alertRef={alertRef} /> : null}
        <FormActions>
          <Button type="submit" variant="default" disabled={pending}>
            {pending ? copy.settingsSaving : copy.settingsSaveName}
          </Button>
        </FormActions>
      </form>
    </Section>
  );
}

function PasswordSection({ email }: { email: string | null }) {
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({
    current: null as string | null,
    password: null as string | null,
    confirm: null as string | null,
  });
  const [pending, setPending] = useState(false);
  const alertRef = useRef<HTMLParagraphElement>(null);
  const firstError = errors.current ?? errors.password ?? errors.confirm;

  useEffect(() => {
    if (firstError) {
      alertRef.current?.focus();
    }
  }, [firstError]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email) {
      notifyAction("error", copy.profileUnavailable);
      return;
    }

    const fieldErrors = passwordChangeError({ current, password, confirm });
    if (fieldErrors.current || fieldErrors.password || fieldErrors.confirm) {
      setErrors(fieldErrors);
      return;
    }

    setErrors({ current: null, password: null, confirm: null });
    setPending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const signedIn = await supabase.auth.signInWithPassword({
        email,
        password: current,
      });
      if (signedIn.error) {
        const message = signedIn.error.message.replaceAll(current, "").trim();
        notifyAction(
          "error",
          message.length > 0 ? message : copy.settingsPasswordFailed,
        );
        return;
      }

      const updated = await supabase.auth.updateUser({ password });
      if (updated.error) {
        const message = updated.error.message.replaceAll(password, "").trim();
        notifyAction(
          "error",
          message.length > 0 ? message : copy.settingsPasswordFailed,
        );
        return;
      }

      setCurrent("");
      setPassword("");
      setConfirm("");
      setErrors({ current: null, password: null, confirm: null });
      notifyAction("success", copy.settingsPasswordSaved);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      notifyAction(
        "error",
        message.replaceAll(password, "").replaceAll(current, "").trim() ||
          copy.settingsPasswordFailed,
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Section
      title={copy.resetPasswordTitle}
      helper={copy.settingsPasswordHelper}
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={onSubmit}
        aria-busy={pending}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-current-password" className="font-semibold">
            {copy.settingsCurrentPassword}
          </Label>
          <PasswordInput
            kind="password"
            id="settings-current-password"
            name="current-password"
            autoComplete="current-password"
            placeholder={copy.placeholderPassword}
            value={current}
            aria-invalid={errors.current !== null}
            onChange={(event) => {
              setCurrent(event.target.value);
            }}
          />
          {errors.current ? (
            <Alert
              message={errors.current}
              alertRef={firstError === errors.current ? alertRef : undefined}
            />
          ) : null}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-new-password" className="font-semibold">
            {copy.settingsNewPassword}
          </Label>
          <PasswordInput
            kind="password"
            id="settings-new-password"
            name="new-password"
            autoComplete="new-password"
            placeholder={copy.placeholderPassword}
            value={password}
            aria-invalid={errors.password !== null}
            onChange={(event) => {
              setPassword(event.target.value);
            }}
          />
          {errors.password ? (
            <Alert
              message={errors.password}
              alertRef={firstError === errors.password ? alertRef : undefined}
            />
          ) : null}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-confirm-password" className="font-semibold">
            {copy.settingsConfirmPassword}
          </Label>
          <PasswordInput
            kind="confirm"
            id="settings-confirm-password"
            name="confirm-password"
            autoComplete="new-password"
            placeholder={copy.placeholderConfirmPassword}
            value={confirm}
            aria-invalid={errors.confirm !== null}
            onChange={(event) => {
              setConfirm(event.target.value);
            }}
          />
          {errors.confirm ? (
            <Alert
              message={errors.confirm}
              alertRef={firstError === errors.confirm ? alertRef : undefined}
            />
          ) : null}
        </div>
        <FormActions>
          <Button type="submit" variant="default" disabled={pending || !email}>
            {pending ? copy.settingsUpdating : copy.updatePassword}
          </Button>
        </FormActions>
      </form>
    </Section>
  );
}

function DeleteSection({
  email,
  onDeleted,
}: {
  email: string | null;
  onDeleted: () => void;
}) {
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const alertRef = useRef<HTMLParagraphElement>(null);
  const phrase = (email ?? "").trim() === "";
  const dialog = deleteAccountDialog();

  useEffect(() => {
    if (error) {
      alertRef.current?.focus();
    }
  }, [error]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!deleteAccountConfirmed({ email, typed })) {
      setError(
        phrase ? copy.settingsDeletePhrase : copy.settingsDeleteMismatch,
      );
      return;
    }

    setError(null);
    setOpen(true);
  }

  async function onConfirm() {
    if (pending) {
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/account", { method: "DELETE" });
      if (!response.ok) {
        notifyAction(
          "error",
          await responseMessage(response, copy.settingsDeleteFailed),
        );
        setPending(false);
        return;
      }
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      setOpen(false);
      notifyAction("success", copy.accountDeleted);
      onDeleted();
    } catch {
      notifyAction("error", copy.settingsDeleteFailed);
      setPending(false);
    }
  }

  return (
    <Section
      title={copy.settingsDeleteTitle}
      helper={copy.settingsDeleteHelper}
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={onSubmit}
        aria-busy={pending}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="settings-delete-confirm" className="font-semibold">
            {phrase ? copy.settingsDeletePhrase : copy.settingsDeleteConfirm}
          </Label>
          <Input
            id="settings-delete-confirm"
            name="confirm-delete"
            autoComplete="off"
            placeholder={
              phrase
                ? copy.placeholderDeletePhrase
                : copy.placeholderDeleteEmail
            }
            value={typed}
            aria-invalid={error !== null}
            onChange={(event) => {
              setTyped(event.target.value);
            }}
          />
        </div>
        {error ? <Alert message={error} alertRef={alertRef} /> : null}
        <FormActions>
          <Button type="submit" variant="destructive" disabled={pending}>
            {pending ? copy.settingsDeleting : copy.settingsDeleteAction}
          </Button>
        </FormActions>
      </form>
      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          if (pending) {
            return;
          }
          setOpen(next);
        }}
      >
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>{dialog.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {dialog.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>
              {dialog.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              aria-busy={pending}
              onClick={(event) => {
                event.preventDefault();
                void onConfirm();
              }}
            >
              {pending ? copy.settingsDeleting : dialog.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Section>
  );
}
