export class ConfigurationError extends Error {
  readonly missing: string[];
  readonly status = 503;

  constructor(message: string, missing: string[] = []) {
    super(message);
    this.name = "ConfigurationError";
    this.missing = missing;
  }
}

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true";
}

export function requireEnv(names: string[]): Record<string, string> {
  const missing = names.filter((name) => !process.env[name]?.trim());
  if (missing.length > 0) {
    throw new ConfigurationError(
      `Veri Clearance is missing required configuration: ${missing.join(", ")}. Live provider calls fail closed until these values are set.`,
      missing,
    );
  }
  return Object.fromEntries(names.map((name) => [name, process.env[name] as string]));
}

export function optionalEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function optionalEnvAlias(...names: string[]): string | undefined {
  for (const name of names) {
    const value = optionalEnv(name);
    if (value) return value;
  }
  return undefined;
}

export function appUrl(): string {
  return optionalEnvAlias("APP_BASE_URL", "NEXT_PUBLIC_APP_URL") || "http://localhost:3000";
}

export function webauthnRpId(): string {
  return optionalEnvAlias("RP_ID", "WEBAUTHN_RP_ID") || "localhost";
}

export function webauthnOrigin(): string {
  return process.env.WEBAUTHN_ORIGIN?.trim() || appUrl();
}

export function supabaseUrl(): string | undefined {
  return optionalEnvAlias("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL");
}

export const RP_NAME = process.env.RP_NAME?.trim() || "Veri Clearance";
export const BRAND = "Veri Clearance";
