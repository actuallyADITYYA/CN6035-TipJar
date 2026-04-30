import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../src/lib/db';
import { recordTipSchema } from '../../../src/lib/validation';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const parsed = recordTipSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid input', details: parsed.error.issues });
  }

  const { senderAddress, recipientAddress, amount, message, txHash } = parsed.data;

  // Check for duplicate tx hash
  const existing = await prisma.tip.findUnique({ where: { txHash } });
  if (existing) {
    return res.status(409).json({ error: 'Tip with this transaction hash already recorded' });
  }

  const tip = await prisma.tip.create({
    data: {
      senderAddress: senderAddress.toLowerCase(),
      recipientAddress: recipientAddress.toLowerCase(),
      amount,
      message: message || null,
      txHash,
    },
  });

  return res.status(201).json(tip);
}
