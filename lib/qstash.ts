import { Client } from "@upstash/qstash";
import { ConfigurationError, isDemoMode, requireEnv } from "@/lib/config";

export function getQstash(): Client {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never dispatches live QStash jobs that could move money.");
  }
  const env = requireEnv(["QSTASH_TOKEN"]);
  return new Client({ token: env.QSTASH_TOKEN });
}
