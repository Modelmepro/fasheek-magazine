import { ConfigurationError, isDemoMode, optionalEnv, requireEnv } from "@/lib/config";

export interface EmbeddedPayrollRunInput {
  companyId: string;
  workerId: string;
  grossAmount: number;
  supplemental: boolean;
}

export async function runEmbeddedW2Payroll(input: EmbeddedPayrollRunInput): Promise<{ confirmationNumber: string; employerTaxes: number; netPaid: number }> {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never moves money or submits live W-2 payroll.");
  }

  const provider = optionalEnv("EMBEDDED_PAYROLL_PROVIDER") || "gusto";
  if (provider === "check") {
    const env = requireEnv(["CHECK_API_KEY", "CHECK_API_BASE"]);
    const response = await fetch(`${env.CHECK_API_BASE}/payrolls`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.CHECK_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        company: input.companyId,
        employee: input.workerId,
        gross: input.grossAmount,
        supplemental: input.supplemental,
      }),
    });
    if (!response.ok) {
      throw new Error(`Check payroll failed closed with status ${response.status}.`);
    }
    const json = (await response.json()) as { id: string; taxes?: number; net?: number };
    return {
      confirmationNumber: json.id,
      employerTaxes: json.taxes ?? 0,
      netPaid: json.net ?? input.grossAmount,
    };
  }

  const env = requireEnv(["GUSTO_CLIENT_ID", "GUSTO_CLIENT_SECRET", "GUSTO_API_BASE"]);
  const tokenResponse = await fetch(`${env.GUSTO_API_BASE}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: env.GUSTO_CLIENT_ID,
      client_secret: env.GUSTO_CLIENT_SECRET,
      grant_type: "client_credentials",
    }),
  });
  if (!tokenResponse.ok) {
    throw new Error("Gusto Embedded authentication failed closed.");
  }
  const tokenJson = (await tokenResponse.json()) as { access_token: string };
  const payrollResponse = await fetch(`${env.GUSTO_API_BASE}/v1/companies/${input.companyId}/payrolls`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tokenJson.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      employee_id: input.workerId,
      gross_pay: input.grossAmount,
      supplemental: input.supplemental,
    }),
  });
  if (!payrollResponse.ok) {
    throw new Error(`Gusto payroll failed closed with status ${payrollResponse.status}.`);
  }
  const payroll = (await payrollResponse.json()) as { uuid: string; tax_amount?: number; net_pay?: number };
  return {
    confirmationNumber: payroll.uuid,
    employerTaxes: payroll.tax_amount ?? 0,
    netPaid: payroll.net_pay ?? input.grossAmount,
  };
}
