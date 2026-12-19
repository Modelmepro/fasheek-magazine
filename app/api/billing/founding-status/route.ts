import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/config";
import { demoFoundingCount } from "@/lib/demo/data";
import { getPrismaIfConfigured } from "@/lib/prisma";
import {
  FOUNDING_COHORT_CAP,
  FOUNDING_THREE_YEAR_SAVINGS_VS_CORE,
  nextEnterpriseTier,
} from "@/lib/tiers/limits";
import { failClosed } from "@/lib/http";

export async function GET() {
  try {
    let count = demoFoundingCount;
    if (!isDemoMode()) {
      const prisma = getPrismaIfConfigured();
      if (prisma) {
        count = await prisma.subscriptionProfile.count({
          where: { foundingCohortNumber: { not: null } },
        });
      }
    }
    return NextResponse.json({
      foundingCount: count,
      remaining: Math.max(FOUNDING_COHORT_CAP - count, 0),
      cap: FOUNDING_COHORT_CAP,
      threeYearLockedSavings: FOUNDING_THREE_YEAR_SAVINGS_VS_CORE,
      nextTier: nextEnterpriseTier(count),
      soldOut: count >= FOUNDING_COHORT_CAP,
    });
  } catch (error) {
    return failClosed(error);
  }
}
