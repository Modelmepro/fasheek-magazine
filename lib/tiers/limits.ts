import type { SubscriptionTier } from "@prisma/client";

export type TierId =
  | "STARTER"
  | "GROWTH"
  | "PRIVATE_WEALTH"
  | "ENTERPRISE_FOUNDING"
  | "ENTERPRISE_CORE"
  | "ENTERPRISE_SCALE"
  | "ENTERPRISE_INSTITUTIONAL";

export interface TierLimits {
  id: TierId;
  name: string;
  monthlyHeadline: number;
  billedAnnuallyUpfront?: number;
  trialDays: number;
  fullPriceFromDayOne: boolean;
  maxBillers: number | null;
  maxEntities: number | null;
  defaultPaymentMode: "MINIMUM_DUE" | "FULL_STATEMENT";
  paydayWaterfall: boolean;
  scheduleTax: boolean;
  cpaLink: boolean;
  hardwareKeyRequired: boolean;
  dedicatedBrowserless: boolean;
  contractLedger: boolean;
  payroll: boolean;
  profitBonuses: boolean;
  aiCfo: boolean;
  lateFeeCard: boolean;
  timeReclaimedCard: boolean;
  payrollReplacedCard: boolean;
  rateLockYears?: number;
}

export const FOUNDING_COHORT_CAP = 1000;
export const FOUNDING_MONTHLY_RATE = 2000;
export const FOUNDING_ANNUAL_UPFRONT = 24000;
export const FOUNDING_RATE_LOCK_MONTHS = 36;
export const FOUNDING_THREE_YEAR_SAVINGS_VS_CORE = 54000;

export const TIER_LIMITS: Record<TierId, TierLimits> = {
  STARTER: {
    id: "STARTER",
    name: "Starter",
    monthlyHeadline: 8.99,
    trialDays: 30,
    fullPriceFromDayOne: false,
    maxBillers: 5,
    maxEntities: 1,
    defaultPaymentMode: "MINIMUM_DUE",
    paydayWaterfall: false,
    scheduleTax: false,
    cpaLink: false,
    hardwareKeyRequired: false,
    dedicatedBrowserless: false,
    contractLedger: false,
    payroll: false,
    profitBonuses: false,
    aiCfo: false,
    lateFeeCard: true,
    timeReclaimedCard: false,
    payrollReplacedCard: false,
  },
  GROWTH: {
    id: "GROWTH",
    name: "Growth",
    monthlyHeadline: 29,
    trialDays: 0,
    fullPriceFromDayOne: true,
    maxBillers: 15,
    maxEntities: 1,
    defaultPaymentMode: "FULL_STATEMENT",
    paydayWaterfall: true,
    scheduleTax: true,
    cpaLink: true,
    hardwareKeyRequired: false,
    dedicatedBrowserless: false,
    contractLedger: false,
    payroll: false,
    profitBonuses: false,
    aiCfo: false,
    lateFeeCard: true,
    timeReclaimedCard: false,
    payrollReplacedCard: false,
  },
  PRIVATE_WEALTH: {
    id: "PRIVATE_WEALTH",
    name: "Private Wealth",
    monthlyHeadline: 149,
    trialDays: 0,
    fullPriceFromDayOne: true,
    maxBillers: null,
    maxEntities: null,
    defaultPaymentMode: "FULL_STATEMENT",
    paydayWaterfall: true,
    scheduleTax: true,
    cpaLink: true,
    hardwareKeyRequired: true,
    dedicatedBrowserless: true,
    contractLedger: false,
    payroll: false,
    profitBonuses: false,
    aiCfo: false,
    lateFeeCard: true,
    timeReclaimedCard: true,
    payrollReplacedCard: false,
  },
  ENTERPRISE_FOUNDING: {
    id: "ENTERPRISE_FOUNDING",
    name: "Enterprise Founding",
    monthlyHeadline: 2000,
    billedAnnuallyUpfront: 24000,
    trialDays: 0,
    fullPriceFromDayOne: true,
    maxBillers: null,
    maxEntities: null,
    defaultPaymentMode: "FULL_STATEMENT",
    paydayWaterfall: true,
    scheduleTax: true,
    cpaLink: true,
    hardwareKeyRequired: true,
    dedicatedBrowserless: true,
    contractLedger: true,
    payroll: true,
    profitBonuses: true,
    aiCfo: true,
    lateFeeCard: true,
    timeReclaimedCard: true,
    payrollReplacedCard: true,
    rateLockYears: 3,
  },
  ENTERPRISE_CORE: enterpriseScale("ENTERPRISE_CORE", "Enterprise Core", 3500),
  ENTERPRISE_SCALE: enterpriseScale("ENTERPRISE_SCALE", "Enterprise Scale", 6500),
  ENTERPRISE_INSTITUTIONAL: enterpriseScale(
    "ENTERPRISE_INSTITUTIONAL",
    "Enterprise Institutional",
    12000,
  ),
};

function enterpriseScale(id: TierId, name: string, monthlyHeadline: number): TierLimits {
  return {
    id,
    name,
    monthlyHeadline,
    trialDays: 0,
    fullPriceFromDayOne: true,
    maxBillers: null,
    maxEntities: null,
    defaultPaymentMode: "FULL_STATEMENT",
    paydayWaterfall: true,
    scheduleTax: true,
    cpaLink: true,
    hardwareKeyRequired: true,
    dedicatedBrowserless: true,
    contractLedger: true,
    payroll: true,
    profitBonuses: true,
    aiCfo: true,
    lateFeeCard: true,
    timeReclaimedCard: true,
    payrollReplacedCard: true,
  };
}

export function isEnterpriseTier(tier: SubscriptionTier | TierId): boolean {
  return (
    tier === "ENTERPRISE_FOUNDING" ||
    tier === "ENTERPRISE_CORE" ||
    tier === "ENTERPRISE_SCALE" ||
    tier === "ENTERPRISE_INSTITUTIONAL"
  );
}

export function nextEnterpriseTier(foundingCount: number): TierId {
  if (foundingCount < FOUNDING_COHORT_CAP) return "ENTERPRISE_FOUNDING";
  return "ENTERPRISE_CORE";
}

export function canAddBiller(tier: TierId, currentCount: number): boolean {
  const max = TIER_LIMITS[tier].maxBillers;
  return max === null || currentCount < max;
}

export function starterTrialEligible(hasUsedStarterTrial: boolean): boolean {
  return !hasUsedStarterTrial;
}

export function foundingRateLockExpiresAt(activatedAt: Date): Date {
  const expires = new Date(activatedAt);
  expires.setMonth(expires.getMonth() + FOUNDING_RATE_LOCK_MONTHS);
  return expires;
}
