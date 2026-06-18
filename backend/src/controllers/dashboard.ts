import { Request, Response } from 'express';
import prisma from '../services/db';
import { averageRatingGauge } from '../middleware/metrics';

export async function getDashboardStats(req: Request, res: Response) {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // 1. Today's feedback count
    const todayCount = await prisma.feedbackEntry.count({
      where: {
        createdAt: {
          gte: todayStart,
        },
      },
    });

    // 2. Overall average rating
    const aggregateRating = await prisma.feedbackEntry.aggregate({
      _avg: {
        rating: true,
      },
      _count: {
        id: true,
      },
    });

    const overallAverage = aggregateRating._avg.rating || 0;
    const totalCount = aggregateRating._count.id || 0;

    // Update Prometheus gauge
    averageRatingGauge.set(overallAverage);

    // 3. Department-wise stats
    const departments = await prisma.department.findMany({
      include: {
        feedbackEntries: {
          select: {
            rating: true,
          },
        },
      },
    });

    const departmentStats = departments.map((dept: any) => {
      const count = dept.feedbackEntries.length;
      const avgRating =
        count > 0
          ? dept.feedbackEntries.reduce((sum: number, entry: any) => sum + entry.rating, 0) / count
          : 0;

      return {
        id: dept.id,
        name: dept.name,
        count,
        avgRating: Math.round(avgRating * 10) / 10,
      };
    });

    // 4. Latest feedback submissions (limit to 5)
    const latestFeedbacks = await prisma.feedbackEntry.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        location: { select: { name: true } },
        department: { select: { name: true } },
        service: { select: { name: true } },
      },
    });

    // 5. Weekly trend (last 7 days counts)
    const sevenDaysAgo = new Date(todayStart.getTime() - 6 * 24 * 60 * 60 * 1000);
    const feedbackTrendRaw = await prisma.feedbackEntry.findMany({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
      select: {
        createdAt: true,
      },
    });

    // Bucket trend data by day
    const trendBuckets: { [key: string]: number } = {};
    for (let i = 0; i < 7; i++) {
      const date = new Date(sevenDaysAgo.getTime() + i * 24 * 60 * 60 * 1000);
      const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      trendBuckets[dateString] = 0;
    }

    feedbackTrendRaw.forEach((entry: any) => {
      const dateString = entry.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (trendBuckets[dateString] !== undefined) {
        trendBuckets[dateString]++;
      }
    });

    const weeklyTrend = Object.keys(trendBuckets).map((dateStr) => ({
      date: dateStr,
      count: trendBuckets[dateStr],
    }));

    return res.status(200).json({
      todayCount,
      totalCount,
      overallAverage: Math.round(overallAverage * 10) / 10,
      departmentStats,
      latestFeedbacks,
      weeklyTrend,
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}
