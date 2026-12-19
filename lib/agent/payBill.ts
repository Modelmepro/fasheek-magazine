import { chromium, type Page } from "playwright-core";
import { ConfigurationError, isDemoMode, requireEnv } from "@/lib/config";
import { attachDomainFirewall, computePaymentAmount, stripHiddenDom } from "@/lib/agent/securitySandbox";
import { resolveVaultReference, zeroize, type VaultContext } from "@/lib/security/vaultGuard";

export interface PayBillResult {
  confirmationNumber: string;
  amount: number;
}

function parseCredentials(secret: Buffer): { username: string; password: string } {
  const raw = secret.toString("utf8").trim();
  try {
    const json = JSON.parse(raw) as { username?: string; password?: string; email?: string };
    const username = json.username || json.email;
    if (username && json.password) return { username, password: json.password };
  } catch {
    const [username, password] = raw.split(":");
    if (username && password) return { username, password };
  }
  throw new Error("Vault credential is not a usable biller login.");
}

async function fillFirst(page: Page, selectors: string[], value: string): Promise<boolean> {
  for (const selector of selectors) {
    const locator = page.locator(selector).first();
    if ((await locator.count()) > 0) {
      await locator.fill(value);
      return true;
    }
  }
  return false;
}

async function clickFirst(page: Page, selectors: string[]): Promise<boolean> {
  for (const selector of selectors) {
    const locator = page.locator(selector).first();
    if ((await locator.count()) > 0) {
      await locator.click();
      return true;
    }
  }
  return false;
}

async function extractConfirmation(page: Page): Promise<string | null> {
  const text = stripHiddenDom(await page.content());
  const match = text.match(
    /(confirmation|receipt|reference|payment id)[^A-Z0-9]{0,12}([A-Z0-9-]{6,})/i,
  );
  if (match?.[2]) return match[2];
  if (/payment (successful|complete|received)|thank you for your payment/i.test(text)) {
    return `VC-${Date.now()}`;
  }
  return null;
}

export async function payBill(params: {
  loginUrl: string;
  paymentMode: "MINIMUM_DUE" | "FULL_STATEMENT";
  minimumDue: number;
  statementBalance: number;
  encryptedVaultRef: string;
  vault: VaultContext;
}): Promise<PayBillResult> {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never launches bill-pay automation or decrypts vault secrets.");
  }

  const env = requireEnv(["BROWSERLESS_WS_URL", "BROWSERLESS_TOKEN"]);
  const amount = computePaymentAmount({
    paymentMode: params.paymentMode,
    minimumDue: params.minimumDue,
    statementBalance: params.statementBalance,
  });
  if (amount <= 0) {
    throw new Error("Bill payment refused: computed amount is not positive.");
  }

  let confirmationNumber = "";
  await resolveVaultReference(params.encryptedVaultRef, params.vault, async (secret) => {
    const credentials = parseCredentials(secret);
    const usernameBuf = Buffer.from(credentials.username, "utf8");
    const passwordBuf = Buffer.from(credentials.password, "utf8");
    const browser = await chromium.connectOverCDP(
      `${env.BROWSERLESS_WS_URL}?token=${env.BROWSERLESS_TOKEN}`,
    );
    try {
      const context = await browser.newContext();
      const page = await context.newPage();
      await attachDomainFirewall(page, params.loginUrl);
      await page.goto(params.loginUrl, { waitUntil: "domcontentloaded" });

      const userFilled = await fillFirst(
        page,
        ['input[type="email"]', 'input[name*="user" i]', 'input[name*="email" i]', "#username", "#email"],
        usernameBuf.toString("utf8"),
      );
      const passFilled = await fillFirst(page, ['input[type="password"]', "#password"], passwordBuf.toString("utf8"));
      if (!userFilled || !passFilled) {
        throw new Error("Biller login form was not found on the registered domain.");
      }
      const loggedIn = await clickFirst(page, ['button[type="submit"]', 'input[type="submit"]', 'button:has-text("Sign in")', 'button:has-text("Log in")']);
      if (!loggedIn) {
        throw new Error("Biller login submit control was not found.");
      }
      await page.waitForLoadState("domcontentloaded");

      await clickFirst(page, [
        'a:has-text("Pay")',
        'button:has-text("Pay bill")',
        'a:has-text("Make a payment")',
        'button:has-text("Make a payment")',
      ]);
      const amountFilled = await fillFirst(
        page,
        ['input[name*="amount" i]', 'input[id*="amount" i]', 'input[type="number"]'],
        amount.toFixed(2),
      );
      if (!amountFilled) {
        throw new Error("Biller payment amount field was not found.");
      }
      const submitted = await clickFirst(page, [
        'button:has-text("Submit payment")',
        'button:has-text("Pay now")',
        'button:has-text("Confirm payment")',
        'button[type="submit"]',
      ]);
      if (!submitted) {
        throw new Error("Biller payment submit control was not found.");
      }
      await page.waitForLoadState("domcontentloaded");
      const confirmation = await extractConfirmation(page);
      if (!confirmation) {
        throw new Error("Bill payment did not produce a confirmation. Veri Clearance fails closed.");
      }
      confirmationNumber = confirmation;
    } finally {
      zeroize(usernameBuf);
      zeroize(passwordBuf);
      credentials.username = "";
      credentials.password = "";
      await browser.close();
    }
  });

  if (!confirmationNumber) {
    throw new Error("Bill payment failed closed without a confirmation number.");
  }
  return { confirmationNumber, amount };
}
