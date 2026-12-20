import { demoContracts, demoMandates, demoObligations } from "@/lib/demo/data";

type DemoContract = (typeof demoContracts)[number];
type DemoMandate = (typeof demoMandates)[number];

const globalStore = globalThis as unknown as {
  vcDemo?: {
    contracts: DemoContract[];
    mandates: DemoMandate[];
    confirmedIds: string[];
  };
};

function store() {
  if (!globalStore.vcDemo) {
    globalStore.vcDemo = {
      contracts: structuredClone(demoContracts),
      mandates: structuredClone(demoMandates),
      confirmedIds: [],
    };
  }
  return globalStore.vcDemo;
}

export function getDemoContracts() {
  return store().contracts;
}

export function findDemoContractByHash(hash: string) {
  return store().contracts.find((row) => row.contractFileHash === hash) ?? null;
}

export function updateDemoContractHash(id: string, hash: string) {
  const contract = store().contracts.find((row) => row.id === id);
  if (!contract) return null;
  contract.contractFileHash = hash;
  return contract;
}

export function addDemoContract(input: {
  workerPayeeId: string;
  workerName: string;
  entityId: string;
  entityName: string;
  contractFileHash: string;
  extractedSummary: DemoContract["extractedSummary"];
}) {
  const contract: DemoContract = {
    id: `cl-${Date.now()}`,
    entityId: input.entityId,
    workerPayeeId: input.workerPayeeId,
    workerName: input.workerName,
    entityName: input.entityName,
    employerConfirmed: false,
    contractFileHash: input.contractFileHash,
    extractedSummary: input.extractedSummary,
  };
  store().contracts.unshift(contract);
  return contract;
}

export function confirmDemoContract(id: string) {
  const contract = store().contracts.find((row) => row.id === id);
  if (!contract) return null;
  contract.employerConfirmed = true;
  store().confirmedIds.push(id);
  return contract;
}

export function getDemoObligations() {
  return demoObligations.map((row) => {
    if (row.status === "PENDING_EMPLOYER_CONFIRMATION" && store().confirmedIds.includes("cl-1")) {
      return { ...row, status: "SCHEDULED_ACTIVE" };
    }
    return row;
  });
}

export function getDemoMandates() {
  return store().mandates;
}

export function revokeDemoMandate(id: string) {
  const mandate = store().mandates.find((row) => row.id === id);
  if (!mandate) return null;
  mandate.isActive = false;
  return mandate;
}

export function grantDemoMandate(scopeType: string, entityName: string) {
  const mandate = {
    id: `m-${Date.now()}`,
    scopeType,
    entityName,
    expiresAt: "2027-12-19",
    isActive: true,
    signedAt: new Date().toISOString().slice(0, 10),
  };
  store().mandates.unshift(mandate);
  return mandate;
}
