import type { Request, Response, NextFunction } from 'express';
import { reportsService } from '../services/reports.service.js';
import type { ApiResponse } from '../../../common/types/index.js';
import type { QuizReportDto, QuizReportSummaryDto } from '../dto/reports.dto.js';
import { UnauthorizedError } from '../../../common/errors/AppError.js';

export class ReportsController {
  /**
   * GET /api/v1/reports
   * Returns authenticated user's quiz report history.
   */
  public async listReports(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.auth?.userId;
      if (!userId) {
        throw new UnauthorizedError('Authentication required to view quiz reports.');
      }

      const drugId = typeof req.query.drugId === 'string' && req.query.drugId.trim().length > 0
        ? req.query.drugId.trim()
        : undefined;

      const reports = await reportsService.listReportsForUser(userId, drugId);
      const response: ApiResponse<QuizReportSummaryDto[]> = {
        success: true,
        data: reports,
        meta: {
          timestamp: new Date().toISOString(),
          count: reports.length
        }
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/reports/:reportId
   * Returns full question-by-question review for a single report owned by the caller.
   */
  public async getReportById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.auth?.userId;
      if (!userId) {
        throw new UnauthorizedError('Authentication required to view quiz reports.');
      }

      const { reportId } = req.params;
      const report = await reportsService.getReportByIdForUser(reportId, userId);

      const response: ApiResponse<QuizReportDto> = {
        success: true,
        data: report,
        meta: {
          timestamp: new Date().toISOString()
        }
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/reports
   * Grades a quiz set submission server-side, persists report + answers, and returns the report.
   */
  public async createReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.auth?.userId;
      if (!userId) {
        throw new UnauthorizedError('Authentication required to submit and save quiz reports.');
      }

      const report = await reportsService.createReportForUser(userId, req.body);
      const response: ApiResponse<QuizReportDto> = {
        success: true,
        data: report,
        meta: {
          timestamp: new Date().toISOString()
        }
      };
      res.status(201).json(response);
    } catch (err) {
      next(err);
    }
  }
}

export const reportsController = new ReportsController();

