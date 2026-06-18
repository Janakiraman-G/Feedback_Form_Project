import { Request, Response } from 'express';
import prisma from '../services/db';

export async function getMasters(req: Request, res: Response) {
  try {
    const locations = await prisma.location.findMany({
      orderBy: { name: 'asc' },
    });

    const departments = await prisma.department.findMany({
      include: {
        services: {
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    });

    return res.status(200).json({
      locations,
      departments,
    });
  } catch (error) {
    console.error('Get masters error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
