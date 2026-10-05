const REQUIRED = [
  "GEMINI_API_KEY",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

export type ServerEnv = Record<(typeof REQUIRED)[number], string>;

export type EnvSource = { readonly [name: string]: string | undefined };

export class ConfigError extends Error {
  readonly missing: string[];

  constructor(missing: string[]) {
    super(`Missing server configuration: ${missing.join(", ")}`);
    this.name = "ConfigError";
    this.missing = missing;
  }
}

export function readServerEnv(source: EnvSource): ServerEnv {
  const missing = REQUIRED.filter((name) => (source[name] ?? "").trim() === "");
  if (missing.length > 0) throw new ConfigError([...missing]);
  return {
    GEMINI_API_KEY: source.GEMINI_API_KEY!.trim(),
    NEXT_PUBLIC_SUPABASE_URL: source.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
    SUPABASE_SERVICE_ROLE_KEY: source.SUPABASE_SERVICE_ROLE_KEY!.trim(),
  };
}
