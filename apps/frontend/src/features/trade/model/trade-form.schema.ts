import { z } from "zod";

const sharesSchema = z
  .string()
  .trim()
  .min(1, "Shares are required.")
  .regex(/^\d+$/, "Shares must be a whole number.")
  .refine((value) => Number(value) >= 1, "Minimum purchase is 1 share.")
  .refine((value) => Number(value) <= 1000, "Maximum purchase is 1000 shares.");

export const tradeFormSchema = z.object({
  outcome: z.enum(["YES", "NO"]),
  shares: sharesSchema
});

export type TradeFormInput = z.infer<typeof tradeFormSchema>;

export type TradeFormValues = {
  readonly outcome: TradeFormInput["outcome"];
  readonly shares: number;
};

export const parseTradeFormValues = (values: TradeFormInput): TradeFormValues | null => {
  const result = tradeFormSchema.safeParse(values);

  if (!result.success) {
    return null;
  }

  return {
    outcome: result.data.outcome,
    shares: Number(result.data.shares)
  };
};
