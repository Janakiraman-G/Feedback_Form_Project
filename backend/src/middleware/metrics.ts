import { Request, Response, NextFunction } from 'express';
import * as client from 'prom-client';

// Collect default metrics (CPU, Memory, etc.)
client.collectDefaultMetrics();

// Define HTTP metrics
export const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

export const httpRequestDurationSeconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 1, 1.5, 2, 5],
});

// Define business metrics
export const feedbackSubmissionsTotal = new client.Counter({
  name: 'feedback_submissions_total',
  help: 'Total number of patient feedback submissions',
  labelNames: ['department', 'rating'],
});

export const averageRatingGauge = new client.Gauge({
  name: 'feedback_average_rating',
  help: 'Average feedback rating',
});

// Middleware function to monitor requests
export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = process.hrtime();
  
  res.on('finish', () => {
    const duration = process.hrtime(start);
    const durationInSeconds = duration[0] + duration[1] / 1e9;
    
    // Clean route to avoid metric cardinality explosion (e.g. /api/masters/abc -> /api/masters/:id)
    let route = req.baseUrl + req.path;
    if (req.route && req.route.path) {
      route = req.baseUrl + req.route.path;
    }
    
    const statusCode = res.statusCode.toString();
    const method = req.method;

    httpRequestsTotal.inc({ method, route, status_code: statusCode });
    httpRequestDurationSeconds.observe({ method, route, status_code: statusCode }, durationInSeconds);
  });

  next();
}

// Metrics endpoint handler
export async function getMetrics(req: Request, res: Response) {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
}
