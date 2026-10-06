import { limits } from "./limits";

const REQUIRED = [
  "GLM_API_KEY",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

const PUBLIC_SECRET_NAMES = [
  "NEXT_PUBLIC_GEMINI_API_KEY",
  "NEXT_PUBLIC_GLM_API_KEY",
  "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY",
] as const;

export type ServerEnv = {
  GLM_API_KEY: string;
  GLM_BASE_URL: string;
  GLM_MODEL: string;
  GEMINI_API_KEY: string;
  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
};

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

  const exposed = PUBLIC_SECRET_NAMES.filter(
    (name) => (source[name] ?? "").trim() !== "",
  );
  if (exposed.length > 0) throw new ConfigError([...exposed]);

  const baseUrl = (source.GLM_BASE_URL ?? limits.glmBaseUrl).trim();
  const model = (source.GLM_MODEL ?? limits.glmModel).trim();

  return {
    GLM_API_KEY: source.GLM_API_KEY!.trim(),
    GLM_BASE_URL: baseUrl === "" ? limits.glmBaseUrl : baseUrl,
    GLM_MODEL: model === "" ? limits.glmModel : model,
    GEMINI_API_KEY: (source.GEMINI_API_KEY ?? "").trim(),
    NEXT_PUBLIC_SUPABASE_URL: source.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
    SUPABASE_SERVICE_ROLE_KEY: source.SUPABASE_SERVICE_ROLE_KEY!.trim(),
  };
}
