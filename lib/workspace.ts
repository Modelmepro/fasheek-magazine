import { isDemoMode } from "@/lib/config";
import { getSession } from "@/lib/auth/session";
import { aggregateCrossEntityMetrics } from "@/lib/cfo/metrics";
import {
  demoBillers,
  demoEntities,
  demoFoundingCount,
  demoMetricsByEntity,
  demoUser,
  demoWorkers,
} from "@/lib/demo/data";
import { getDemoContracts, getDemoMandates, getDemoObligations } from "@/lib/demo/store";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { TIER_LIMITS, type TierId } from "@/lib/tiers/limits";

export async function loadWorkspace() {
  const session = await getSession();
  if (!session) return null;

  if (session.demo || isDemoMode()) {
    const metrics = aggregateCrossEntityMetrics(
      demoMetricsByEntity.map((row) => ({
        ...row,
        vendors: ["City Utilities", "Office Supply Co"],
      })),
    );
    return {
      session,
      demo: true,
      user: demoUser,
      tier: demoUser.tier,
      limits: TIER_LIMITS[demoUser.tier],
      entities: demoEntities,
      workers: demoWorkers,
      contracts: getDemoContracts(),
      obligations: getDemoObligations(),
      billers: demoBillers,
      mandates: getDemoMandates(),
      metrics,
      foundingCount: demoFoundingCount,
    };
  }

  const prisma = getPrismaIfConfigured();
  if (!prisma) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      subscription: true,
      entities: {
        include: {
          workers: true,
          billers: true,
          obligations: true,
          contractLedgers: { include: { workerPayee: true, obligations: true } },
        },
      },
      mandates: true,
    },
  });
  if (!user || !user.subscription) return null;

  const metrics = aggregateCrossEntityMetrics(
    user.entities.map((entity) => ({
      entityId: entity.id,
      name: entity.name,
      revenue: 0,
      w2Payroll: 0,
      w2Taxes: 0,
      spend1099: 0,
      contractualBonuses: entity.obligations
        .filter((row) => row.status === "SCHEDULED_ACTIVE")
        .reduce((sum, row) => sum + row.amount, 0),
      discretionaryBonuses: 0,
      operatingBills: entity.billers.reduce((sum, row) => sum + row.lastStatementAmount, 0),
      vendors: entity.billers.map((row) => row.name),
    })),
  );

  const foundingCount = await prisma.subscriptionProfile.count({
    where: { foundingCohortNumber: { not: null } },
  });

  return {
    session,
    demo: false,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      tier: user.subscription.tier as TierId,
      foundingCohortNumber: user.subscription.foundingCohortNumber,
      lockedMonthlyRate: user.subscription.lockedMonthlyRate,
      estimatedHourlyValue: user.subscription.estimatedHourlyValue,
      priorYearLateFeesPaid: user.subscription.priorYearLateFeesPaid,
      replacedPayrollMonthlyBenchmark: user.subscription.replacedPayrollMonthlyBenchmark,
    },
    tier: user.subscription.tier as TierId,
    limits: TIER_LIMITS[user.subscription.tier as TierId],
    entities: user.entities,
    workers: user.entities.flatMap((entity) => entity.workers),
    contracts: user.entities.flatMap((entity) =>
      entity.contractLedgers.map((ledger) => ({
        ...ledger,
        workerName: ledger.workerPayee.fullName,
        entityName: entity.name,
        extractedSummary: ledger.extractedSummaryJson as {
          obligations: Array<{ type: string; amount: number; dueDate: string; quotedClauseText: string }>;
        },
      })),
    ),
    obligations: user.entities.flatMap((entity) => entity.obligations),
    billers: user.entities.flatMap((entity) => entity.billers),
    mandates: user.mandates,
    metrics,
    foundingCount,
  };
}
