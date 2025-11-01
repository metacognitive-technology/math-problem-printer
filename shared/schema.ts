import { z } from "zod";

export const worksheetConfigSchema = z.object({
  minTable: z.number().min(1).max(12),
  maxTable: z.number().min(1).max(12),
  problemCount: z.enum(["10", "20", "30", "50"]),
  orderType: z.enum(["random", "sequential"]),
  includeAnswerKey: z.boolean().default(false),
  layout: z.enum(["horizontal", "vertical"]).default("horizontal"),
  fontSize: z.enum(["small", "medium", "large"]).default("medium"),
});

export type WorksheetConfig = z.infer<typeof worksheetConfigSchema>;

export interface MultiplicationProblem {
  multiplicand: number;
  multiplier: number;
  answer: number;
}

export interface WorksheetData {
  config: WorksheetConfig;
  problems: MultiplicationProblem[];
  generatedAt: Date;
}
