import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../services/db';
import { feedbackSubmissionsTotal } from '../middleware/metrics';

// Zod schema for feedback validation
const feedbackSchema = z.object({
  patientName: z.string().max(100).optional().nullable(),
  age: z.coerce.number().int().min(1).max(120),
  visitType: z.enum(['OP', 'IP']),
  rating: z.coerce.number().int().min(1).max(5),
  comments: z.string().max(1000).optional().nullable(),
  locationId: z.string().uuid(),
  departmentId: z.string().uuid(),
  serviceId: z.string().uuid(),
});

export async function createFeedback(req: Request, res: Response) {
  try {
    const parseResult = feedbackSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parseResult.error.errors,
      });
    }

    const data = parseResult.data;

    // Verify relations exist in database
    const [locationExists, departmentExists, serviceExists] = await Promise.all([
      prisma.location.findUnique({ where: { id: data.locationId } }),
      prisma.department.findUnique({ where: { id: data.departmentId } }),
      prisma.service.findFirst({
        where: {
          id: data.serviceId,
          departmentId: data.departmentId,
        },
      }),
    ]);

    if (!locationExists) {
      return res.status(400).json({ error: 'Invalid locationId provided.' });
    }
    if (!departmentExists) {
      return res.status(400).json({ error: 'Invalid departmentId provided.' });
    }
    if (!serviceExists) {
      return res.status(400).json({ error: 'Invalid serviceId provided or service does not belong to the selected department.' });
    }

    // Save feedback to the database
    const feedback = await prisma.feedbackEntry.create({
      data: {
        patientName: data.patientName || 'Anonymous',
        age: data.age,
        visitType: data.visitType,
        rating: data.rating,
        comments: data.comments,
        locationId: data.locationId,
        departmentId: data.departmentId,
        serviceId: data.serviceId,
      },
      include: {
        department: true,
      },
    });

    // Increment Prometheus counter
    feedbackSubmissionsTotal.inc({
      department: feedback.department.name,
      rating: feedback.rating.toString(),
    });

    return res.status(201).json({
      message: 'Feedback submitted successfully.',
      id: feedback.id,
    });
  } catch (error) {
    console.error('Create feedback error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
