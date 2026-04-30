import type { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from '../../../src/lib/db';
import { userProfileSchema, walletAddressSchema } from '../../../src/lib/validation';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const parsed = walletAddressSchema.safeParse(req.query.address);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid wallet address' });
    }

    const user = await prisma.user.findUnique({
      where: { walletAddress: parsed.data.toLowerCase() },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json(user);
  }

  if (req.method === 'POST') {
    const parsed = userProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid input', details: parsed.error.issues });
    }

    const { walletAddress, displayName } = parsed.data;

    const user = await prisma.user.upsert({
      where: { walletAddress: walletAddress.toLowerCase() },
      update: { displayName },
      create: {
        walletAddress: walletAddress.toLowerCase(),
        displayName,
      },
    });

    return res.status(200).json(user);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
