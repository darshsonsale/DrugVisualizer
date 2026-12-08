import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { sensitiveRateLimiter } from '../../middleware/index.js';
import { reportsController } from './controllers/reports.controller.js';

export const reportsRouter: Router = Router();

// All report endpoints strictly require verified user authentication
reportsRouter.use(requireAuth);

// GET /api/v1/reports - List authenticated user's quiz reports (optional ?drugId= filter)
reportsRouter.get('/', (req, res, next) => reportsController.listReports(req, res, next));

// GET /api/v1/reports/:reportId - Retrieve detailed report owned by authenticated user
reportsRouter.get('/:reportId', (req, res, next) => reportsController.getReportById(req, res, next));

// POST /api/v1/reports - Submit quiz set answers, grade server-side, and persist report
reportsRouter.post('/', sensitiveRateLimiter, (req, res, next) => reportsController.createReport(req, res, next));

