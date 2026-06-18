import express from 'express';
import cors from 'cors';
import { config } from './config';
import apiRouter from './routes/api';
import { metricsMiddleware, getMetrics } from './middleware/metrics';
import prisma from './services/db';

const app = express();

// Enable CORS
app.use(cors({
  origin: '*', // In production, we'd specify our frontend domain
  credentials: true,
}));

// Parse JSON request bodies
app.use(express.json());

// Prometheus Metrics Middleware (computes latency/request counts)
app.use(metricsMiddleware);

// API routes
app.use('/api', apiRouter);

// Prometheus Metrics endpoint
app.get('/metrics', getMetrics);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Application Error:', err);
  res.status(500).json({ error: 'An unexpected error occurred.' });
});

// Start the server
const server = app.listen(config.PORT, () => {
  console.log(`==========================================`);
  console.log(` KauFeedback Backend API Server Running `);
  console.log(` Port:    ${config.PORT}                      `);
  console.log(` Environment: ${config.NODE_ENV}             `);
  console.log(`==========================================`);
});

// Graceful Shutdown
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

async function gracefulShutdown() {
  console.log('Shutting down server...');
  server.close(async () => {
    console.log('Express server closed.');
    await prisma.$disconnect();
    console.log('Prisma disconnected. Exit.');
    process.exit(0);
  });
}
