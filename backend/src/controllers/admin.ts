import { Request, Response } from 'express';
import { z } from 'zod';
import prisma from '../services/db';

const departmentSchema = z.object({
  name: z.string().min(2).max(100),
});

const serviceSchema = z.object({
  name: z.string().min(2).max(100),
  departmentId: z.string().uuid(),
});

// Admin entries retriever
export async function getEntries(req: Request, res: Response) {
  try {
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 10;
    const search = (req.query.search as string) || '';
    const rating = req.query.rating ? parseInt(req.query.rating as string, 10) : undefined;
    const departmentId = req.query.departmentId as string;
    const locationId = req.query.locationId as string;

    const skip = (page - 1) * limit;

    // Build query conditions
    const where: any = {};

    if (search) {
      where.OR = [
        { patientName: { contains: search, mode: 'insensitive' } },
        { comments: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (rating !== undefined && !isNaN(rating)) {
      where.rating = rating;
    }

    if (departmentId) {
      where.departmentId = departmentId;
    }

    if (locationId) {
      where.locationId = locationId;
    }

    // Query DB
    const [entries, total] = await Promise.all([
      prisma.feedbackEntry.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          location: { select: { name: true } },
          department: { select: { name: true } },
          service: { select: { name: true } },
        },
      }),
      prisma.feedbackEntry.count({ where }),
    ]);

    return res.status(200).json({
      entries,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get admin entries error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

// Add Department
export async function createDepartment(req: Request, res: Response) {
  try {
    const parseResult = departmentSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: 'Validation failed', details: parseResult.error.errors });
    }

    const { name } = parseResult.data;

    // Check duplicate
    const existing = await prisma.department.findUnique({
      where: { name },
    });

    if (existing) {
      return res.status(400).json({ error: 'Department with this name already exists.' });
    }

    const department = await prisma.department.create({
      data: { name },
    });

    return res.status(201).json({
      message: 'Department created successfully.',
      department,
    });
  } catch (error) {
    console.error('Create department error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

// Add Service
export async function createService(req: Request, res: Response) {
  try {
    const parseResult = serviceSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: 'Validation failed', details: parseResult.error.errors });
    }

    const { name, departmentId } = parseResult.data;

    // Verify department exists
    const dept = await prisma.department.findUnique({
      where: { id: departmentId },
    });

    if (!dept) {
      return res.status(404).json({ error: 'Department not found.' });
    }

    // Check duplicate service in this department
    const existing = await prisma.service.findFirst({
      where: {
        name,
        departmentId,
      },
    });

    if (existing) {
      return res.status(400).json({ error: 'Service with this name already exists in this department.' });
    }

    const service = await prisma.service.create({
      data: {
        name,
        departmentId,
      },
    });

    return res.status(201).json({
      message: 'Service/Doctor created successfully.',
      service,
    });
  } catch (error) {
    console.error('Create service error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
