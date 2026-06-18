import { Router } from 'express';
import { login } from '../controllers/auth';
import { getMasters } from '../controllers/masters';
import { createFeedback } from '../controllers/feedback';
import { getDashboardStats } from '../controllers/dashboard';
import { getEntries, createDepartment, createService } from '../controllers/admin';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Auth Route
router.post('/auth/login', login);

// Masters Route
router.get('/masters', getMasters);

// Feedback Route
router.post('/feedback', createFeedback);

// Dashboard Route
router.get('/dashboard', getDashboardStats);

// Admin Routes (Protected by JWT Auth)
router.get('/admin/entries', authMiddleware, getEntries);
router.post('/admin/departments', authMiddleware, createDepartment);
router.post('/api/admin/departments', authMiddleware, createDepartment); // support matching /api/admin/departments if base route has it
router.post('/admin/services', authMiddleware, createService);

export default router;
