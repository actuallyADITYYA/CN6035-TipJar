import { z } from 'zod';

export const walletAddressSchema = z.string().regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid wallet address');

export const txHashSchema = z.string().regex(/^0x[a-fA-F0-9]{64}$/, 'Invalid transaction hash');

export const tipAmountSchema = z
  .string()
  .refine((val) => !isNaN(Number(val)) && Number(val) > 0, 'Amount must be a positive number');

export const recordTipSchema = z.object({
  senderAddress: walletAddressSchema,
  recipientAddress: walletAddressSchema,
  amount: tipAmountSchema,
  message: z.string().max(500).optional(),
  txHash: txHashSchema,
});

export const userProfileSchema = z.object({
  walletAddress: walletAddressSchema,
  displayName: z.string().min(1).max(50).optional(),
});
