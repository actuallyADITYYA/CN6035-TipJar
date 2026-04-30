import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../src/lib/db';
import { walletAddressSchema } from '../../../src/lib/validation';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { address, type } = req.query;

  if (address) {
    const parsed = walletAddressSchema.safeParse(address);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid wallet address' });
    }

    const walletAddress = parsed.data.toLowerCase();
    const filterType = type === 'sent' ? 'sent' : type === 'received' ? 'received' : 'all';

    const where =
      filterType === 'sent'
        ? { senderAddress: walletAddress }
        : filterType === 'received'
        ? { recipientAddress: walletAddress }
        : {
            OR: [{ senderAddress: walletAddress }, { recipientAddress: walletAddress }],
          };

    const tips = await prisma.tip.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return res.status(200).json(tips);
  }

  // Return recent tips if no address filter
  const tips = await prisma.tip.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  return res.status(200).json(tips);
}
