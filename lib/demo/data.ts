import type { TierId } from "@/lib/tiers/limits";

export const DEMO_CPA_TOKEN = "demo-cpa-readonly";

export const demoUser = {
  id: "demo-user",
  email: "principal@vericlearance.example",
  name: "Alexandra Chen",
  tier: "ENTERPRISE_FOUNDING" as TierId,
  foundingCohortNumber: 42,
  lockedMonthlyRate: 2000,
  estimatedHourlyValue: 350,
  priorYearLateFeesPaid: 1860,
  replacedPayrollMonthlyBenchmark: 10000,
};

export const demoEntities = [
  { id: "ent-a", name: "Company A LLC", einLast4: "4412", industry: "Professional services", isDefaultPersonal: false },
  { id: "ent-b", name: "Company B Inc", einLast4: "9081", industry: "Software", isDefaultPersonal: false },
  { id: "ent-c", name: "Harbor Properties LLC", einLast4: "2204", industry: "Real estate", isDefaultPersonal: false },
  { id: "ent-d", name: "Northline Studio", einLast4: "7730", industry: "Media", isDefaultPersonal: false },
  { id: "ent-e", name: "Personal Household", einLast4: null, industry: "Personal", isDefaultPersonal: true },
];

export const demoWorkers = [
  {
    id: "w-1",
    entityId: "ent-a",
    workerType: "W2_EMPLOYEE" as const,
    fullName: "Jordan Hale",
    email: "jordan.hale@example.com",
    roleTitle: "Controller",
    startDate: "2025-03-01",
    paySchedule: "SEMIMONTHLY" as const,
    basePayAmount: 6200,
    w9Collected: false,
    isActive: true,
  },
  {
    id: "w-2",
    entityId: "ent-a",
    workerType: "CONTRACTOR_1099" as const,
    fullName: "Priya Shah",
    email: "priya.shah@example.com",
    roleTitle: "Design contractor",
    startDate: "2025-06-15",
    paySchedule: "MONTHLY" as const,
    basePayAmount: 4500,
    w9Collected: true,
    isActive: true,
  },
  {
    id: "w-3",
    entityId: "ent-b",
    workerType: "W2_EMPLOYEE" as const,
    fullName: "Marcus Adeyemi",
    email: "marcus.adeyemi@example.com",
    roleTitle: "Engineering lead",
    startDate: "2024-12-19",
    paySchedule: "BIWEEKLY" as const,
    basePayAmount: 7800,
    w9Collected: false,
    isActive: true,
  },
];

export const demoContracts = [
  {
    id: "cl-1",
    entityId: "ent-a",
    workerPayeeId: "w-1",
    workerName: "Jordan Hale",
    entityName: "Company A LLC",
    employerConfirmed: false,
    contractFileHash: "demo-sha256-jordan-hale-offer",
    extractedSummary: {
      basePay: 6200,
      paySchedule: "SEMIMONTHLY",
      obligations: [
        {
          type: "BASE_SALARY",
          amount: 6200,
          dueDate: "2026-12-31",
          clause: "Employee shall receive a gross semi-monthly salary of $6,200.00.",
        },
        {
          type: "TENURE_ANNIVERSARY_BONUS",
          amount: 50000,
          dueDate: "2027-03-01",
          clause: "A 1-Year Retention Bonus of $50,000.00 shall be paid on the first anniversary of the Start Date.",
        },
      ],
    },
  },
  {
    id: "cl-2",
    entityId: "ent-b",
    workerPayeeId: "w-3",
    workerName: "Marcus Adeyemi",
    entityName: "Company B Inc",
    employerConfirmed: true,
    contractFileHash: "demo-sha256-marcus-offer",
    extractedSummary: {
      basePay: 7800,
      paySchedule: "BIWEEKLY",
      obligations: [
        {
          type: "SIGNING_BONUS",
          amount: 15000,
          dueDate: "2025-01-15",
          clause: "A signing bonus of $15,000.00 is payable within 30 days of the Start Date.",
        },
        {
          type: "TENURE_ANNIVERSARY_BONUS",
          amount: 20000,
          dueDate: "2026-12-19",
          clause: "An anniversary bonus of $20,000.00 is payable on each anniversary of the Start Date.",
        },
      ],
    },
  },
];

export const demoObligations = [
  {
    id: "ob-1",
    entityId: "ent-b",
    entityName: "Company B Inc",
    workerName: "Marcus Adeyemi",
    obligationType: "TENURE_ANNIVERSARY_BONUS",
    description: "2-year anniversary bonus",
    amount: 20000,
    dueDate: "2026-12-19",
    quotedClauseText: "An anniversary bonus of $20,000.00 is payable on each anniversary of the Start Date.",
    status: "SCHEDULED_ACTIVE",
  },
  {
    id: "ob-2",
    entityId: "ent-a",
    entityName: "Company A LLC",
    workerName: "Jordan Hale",
    obligationType: "TENURE_ANNIVERSARY_BONUS",
    description: "1-Year Retention Bonus",
    amount: 50000,
    dueDate: "2027-03-01",
    quotedClauseText: "A 1-Year Retention Bonus of $50,000.00 shall be paid on the first anniversary of the Start Date.",
    status: "PENDING_EMPLOYER_CONFIRMATION",
  },
];

export const demoBillers = [
  { id: "b-1", entityId: "ent-e", name: "Primary Mortgage", category: "MORTGAGE_RENT", paymentMode: "FULL_STATEMENT", lastStatementAmount: 4200, lastMinimumDue: 4200, loginUrl: "https://mortgage.example.com" },
  { id: "b-2", entityId: "ent-e", name: "City Utilities", category: "UTILITIES", paymentMode: "FULL_STATEMENT", lastStatementAmount: 286.44, lastMinimumDue: 286.44, loginUrl: "https://utilities.example.com" },
  { id: "b-3", entityId: "ent-e", name: "Reserve Card", category: "CREDIT_CARDS", paymentMode: "FULL_STATEMENT", lastStatementAmount: 1840.12, lastMinimumDue: 75, loginUrl: "https://card.example.com" },
  { id: "b-4", entityId: "ent-a", name: "Office Lease", category: "MORTGAGE_RENT", paymentMode: "FULL_STATEMENT", lastStatementAmount: 6100, lastMinimumDue: 6100, loginUrl: "https://lease.example.com" },
];

export const demoMandates = [
  {
    id: "m-1",
    scopeType: "GLOBAL",
    entityName: "All entities",
    expiresAt: "2027-12-19",
    isActive: true,
    signedAt: "2026-01-04",
  },
  {
    id: "m-2",
    scopeType: "PAYROLL_W2_1099",
    entityName: "Company A LLC",
    expiresAt: "2027-01-04",
    isActive: true,
    signedAt: "2026-01-04",
  },
  {
    id: "m-3",
    scopeType: "CONTRACT_LEDGER",
    entityName: "Company B Inc",
    expiresAt: "2027-01-04",
    isActive: true,
    signedAt: "2026-02-11",
  },
];

export const demoMetricsByEntity = [
  { entityId: "ent-a", name: "Company A LLC", revenue: 186000, w2Payroll: 24800, w2Taxes: 4120, spend1099: 4500, contractualBonuses: 0, discretionaryBonuses: 2500, operatingBills: 18240 },
  { entityId: "ent-b", name: "Company B Inc", revenue: 242000, w2Payroll: 31200, w2Taxes: 5380, spend1099: 12000, contractualBonuses: 20000, discretionaryBonuses: 0, operatingBills: 22110 },
  { entityId: "ent-c", name: "Harbor Properties LLC", revenue: 91000, w2Payroll: 0, w2Taxes: 0, spend1099: 3800, contractualBonuses: 0, discretionaryBonuses: 0, operatingBills: 27400 },
  { entityId: "ent-d", name: "Northline Studio", revenue: 64000, w2Payroll: 14200, w2Taxes: 2310, spend1099: 7600, contractualBonuses: 0, discretionaryBonuses: 1000, operatingBills: 9800 },
  { entityId: "ent-e", name: "Personal Household", revenue: 0, w2Payroll: 0, w2Taxes: 0, spend1099: 0, contractualBonuses: 0, discretionaryBonuses: 0, operatingBills: 6401.56 },
];

export const demoFoundingCount = 42;
