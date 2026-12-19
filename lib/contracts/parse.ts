import { createHash } from "crypto";
import OpenAI from "openai";
import { PDFParse } from "pdf-parse";
import { ConfigurationError, isDemoMode, requireEnv } from "@/lib/config";
import { demoContracts } from "@/lib/demo/data";

export interface ExtractedObligation {
  type: "BASE_SALARY" | "SIGNING_BONUS" | "TENURE_ANNIVERSARY_BONUS" | "PERFORMANCE_MILESTONE_BONUS";
  description: string;
  amount: number;
  dueDate: string;
  quotedClauseText: string;
}

export interface ExtractedContract {
  basePay: number;
  paySchedule: string;
  obligations: ExtractedObligation[];
  rawTextExcerpt: string;
}

export function hashPdf(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex");
}

export async function extractPdfText(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: buffer });
  const result = await parser.getText();
  await parser.destroy();
  return result.text;
}

export function addYears(startDate: Date, years: number): Date {
  const next = new Date(startDate);
  next.setFullYear(next.getFullYear() + years);
  return next;
}

export async function parseContractPdf(params: {
  buffer: Buffer;
  startDate: Date;
}): Promise<ExtractedContract> {
  if (isDemoMode() && !process.env.OPENAI_API_KEY?.trim()) {
    const demo = demoContracts[0];
    return {
      basePay: demo.extractedSummary.basePay,
      paySchedule: demo.extractedSummary.paySchedule,
      obligations: demo.extractedSummary.obligations.map((item) => ({
        type: item.type as ExtractedObligation["type"],
        description: item.clause,
        amount: item.amount,
        dueDate: item.dueDate,
        quotedClauseText: item.clause,
      })),
      rawTextExcerpt: "DEMO MODE extraction — labeled sample, not a live LLM parse.",
    };
  }

  const env = requireEnv(["OPENAI_API_KEY"]);
  const text = await extractPdfText(params.buffer);
  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "Extract compensation obligations from an employment or contractor agreement. Return JSON with basePay (number), paySchedule, and obligations[{type, description, amount, quotedClauseText, yearsFromStart|daysFromStart}]. Do not invent amounts that are not in the contract. Amounts will be verified in application code.",
      },
      {
        role: "user",
        content: text.slice(0, 20000),
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("Contract parser returned an empty response.");
  }
  const parsed = JSON.parse(raw) as {
    basePay: number;
    paySchedule: string;
    obligations: Array<{
      type: ExtractedObligation["type"];
      description: string;
      amount: number;
      quotedClauseText: string;
      yearsFromStart?: number;
      daysFromStart?: number;
    }>;
  };

  const obligations: ExtractedObligation[] = (parsed.obligations ?? []).map((item) => {
    const due = new Date(params.startDate);
    if (item.yearsFromStart) due.setFullYear(due.getFullYear() + item.yearsFromStart);
    if (item.daysFromStart) due.setDate(due.getDate() + item.daysFromStart);
    return {
      type: item.type,
      description: item.description,
      amount: Number(item.amount),
      dueDate: due.toISOString().slice(0, 10),
      quotedClauseText: item.quotedClauseText,
    };
  });

  return {
    basePay: Number(parsed.basePay),
    paySchedule: parsed.paySchedule,
    obligations,
    rawTextExcerpt: text.slice(0, 500),
  };
}

export function upcomingReserveWindow(dueDate: Date, now = new Date()): boolean {
  const ms = dueDate.getTime() - now.getTime();
  const days = ms / (1000 * 60 * 60 * 24);
  return days >= 0 && days <= 30;
}
