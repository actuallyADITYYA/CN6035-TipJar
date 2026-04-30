import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';

type ApiHandler = (req: NextApiRequest, res: NextApiResponse) => Promise<void>;

export function withAuth(handler: ApiHandler): ApiHandler {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const session = await getSession({ req });

    if (!session) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    return handler(req, res);
  };
}
