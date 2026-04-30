import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../src/lib/db';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const totalTips = await prisma.tip.count();

  const allTips = await prisma.tip.findMany({ select: { amount: true } });
  const totalEth = allTips.reduce((sum: number, tip: { amount: string }) => sum + parseFloat(tip.amount), 0);

  // Top tippers by count
  const tipperCounts = await prisma.tip.groupBy({
    by: ['senderAddress'],
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 5,
  });

  const topTippers = tipperCounts.map((t: { senderAddress: string; _count: { id: number } }) => ({
    address: t.senderAddress,
    count: t._count.id,
  }));

  // Recent activity
  const recentTips = await prisma.tip.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  return res.status(200).json({
    totalTips,
    totalEth: totalEth.toFixed(4),
    topTippers,
    recentTips,
  });
}
