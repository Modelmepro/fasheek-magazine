import Stripe from "stripe";
import { ConfigurationError, isDemoMode, requireEnv } from "@/lib/config";

export async function payContractorAch(params: {
  destinationAccount: string;
  amountCents: number;
  workerName: string;
  w9Collected: boolean;
}): Promise<{ confirmationNumber: string }> {
  if (!params.w9Collected) {
    throw new Error("1099 payout refused: W-9 has not been collected.");
  }
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never moves money or submits live 1099 ACH.");
  }
  const env = requireEnv(["STRIPE_SECRET_KEY"]);
  const stripe = new Stripe(env.STRIPE_SECRET_KEY);
  const transfer = await stripe.transfers.create({
    amount: params.amountCents,
    currency: "usd",
    destination: params.destinationAccount,
    description: `Veri Clearance 1099 ACH for ${params.workerName}`,
  });
  return { confirmationNumber: transfer.id };
}

export function yearEnd1099NecSummary(
  rows: Array<{ workerName: string; totalPaid: number }>,
): Array<{ workerName: string; totalPaid: number; form: "1099-NEC" }> {
  return rows.map((row) => ({ ...row, form: "1099-NEC" as const }));
}
