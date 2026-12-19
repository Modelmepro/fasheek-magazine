import { chromium } from "playwright-core";
import { ConfigurationError, isDemoMode, requireEnv } from "@/lib/config";
import { attachDomainFirewall, computePaymentAmount, stripHiddenDom } from "@/lib/agent/securitySandbox";
import { resolveVaultReference, type VaultContext } from "@/lib/security/vaultGuard";

export async function payBill(params: {
  loginUrl: string;
  paymentMode: "MINIMUM_DUE" | "FULL_STATEMENT";
  minimumDue: number;
  statementBalance: number;
  encryptedVaultRef: string;
  vault: VaultContext;
}): Promise<{ confirmationHint: string; amount: number; pageExcerpt: string }> {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never launches bill-pay automation or decrypts vault secrets.");
  }

  const env = requireEnv(["BROWSERLESS_WS_URL", "BROWSERLESS_TOKEN"]);
  const amount = computePaymentAmount({
    paymentMode: params.paymentMode,
    minimumDue: params.minimumDue,
    statementBalance: params.statementBalance,
  });

  let pageExcerpt = "";
  await resolveVaultReference(params.encryptedVaultRef, params.vault, async () => {
    const browser = await chromium.connectOverCDP(
      `${env.BROWSERLESS_WS_URL}?token=${env.BROWSERLESS_TOKEN}`,
    );
    try {
      const context = await browser.newContext();
      const page = await context.newPage();
      await attachDomainFirewall(page, params.loginUrl);
      await page.goto(params.loginUrl, { waitUntil: "domcontentloaded" });
      const html = await page.content();
      pageExcerpt = stripHiddenDom(html).slice(0, 1000);
    } finally {
      await browser.close();
    }
  });

  return {
    confirmationHint: "browser-session-complete",
    amount,
    pageExcerpt,
  };
}
