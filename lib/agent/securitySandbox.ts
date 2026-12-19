import { URL } from "url";

const PAYMENT_PROCESSOR_HOSTS = [
  "js.stripe.com",
  "api.stripe.com",
  "checkout.stripe.com",
  "hooks.stripe.com",
  "plaid.com",
  "cdn.plaid.com",
  "production.plaid.com",
  "sandbox.plaid.com",
  "api.mercury.com",
];

export function rootDomain(loginUrl: string): string {
  const host = new URL(loginUrl).hostname.toLowerCase();
  const parts = host.split(".");
  if (parts.length <= 2) return host;
  return parts.slice(-2).join(".");
}

export function isAllowedHost(requestUrl: string, loginUrl: string): boolean {
  let host: string;
  try {
    host = new URL(requestUrl).hostname.toLowerCase();
  } catch {
    return false;
  }
  const allowedRoot = rootDomain(loginUrl);
  if (host === allowedRoot || host.endsWith(`.${allowedRoot}`)) return true;
  return PAYMENT_PROCESSOR_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
}

export function stripHiddenDom(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+hidden[^>]*>[\s\S]*?<\/[^>]+>/gi, "")
    .replace(/<[^>]+aria-hidden=["']true["'][^>]*>[\s\S]*?<\/[^>]+>/gi, "")
    .replace(/style=["'][^"']*display:\s*none[^"']*["']/gi, "");
}

export async function attachDomainFirewall(
  page: {
    route: (
      pattern: string,
      handler: (route: {
        request: () => { url: () => string };
        abort: () => Promise<void>;
        continue: () => Promise<void>;
      }) => Promise<void> | void,
    ) => Promise<unknown>;
  },
  loginUrl: string,
): Promise<void> {
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (!isAllowedHost(url, loginUrl)) {
      await route.abort();
      return;
    }
    await route.continue();
  });
}

export function computePaymentAmount(params: {
  paymentMode: "MINIMUM_DUE" | "FULL_STATEMENT";
  minimumDue: number;
  statementBalance: number;
}): number {
  if (params.paymentMode === "MINIMUM_DUE") {
    return roundMoney(params.minimumDue);
  }
  return roundMoney(params.statementBalance);
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
