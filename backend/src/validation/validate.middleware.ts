/**
 * Drug Path Visualiser - Request Validation Middleware
 * Enforces declarative input validation for bodies, queries, and path parameters.
 */

import type { Request, Response, NextFunction } from 'express';
import type { Schema } from './validator.js';
import { ValidationError, type ValidationIssue } from '../errors/index.js';

function formatValidationMessage(fallback: string, issues: ValidationIssue[]): string {
  if (!issues || issues.length === 0) return fallback;
  return issues.map((issue) => issue.message).join(' ');
}

export function validateBody<T extends Record<string, unknown> | unknown[]>(schema: Schema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.parse(req.body, 'body');
    if (!result.success) {
      return next(new ValidationError(formatValidationMessage('Invalid request payload', result.issues), result.issues));
    }
    req.body = result.data;
    next();
  };
}

export function validateQuery<T extends Record<string, unknown>>(schema: Schema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.parse(req.query, 'query');
    if (!result.success) {
      return next(new ValidationError(formatValidationMessage('Invalid query parameters', result.issues), result.issues));
    }
    req.query = result.data as Record<string, unknown> as Request['query'];
    next();
  };
}

export function validateParams<T extends Record<string, unknown>>(schema: Schema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.parse(req.params, 'params');
    if (!result.success) {
      return next(new ValidationError(formatValidationMessage('Invalid path parameters', result.issues), result.issues));
    }
    req.params = result.data as Record<string, string>;
    next();
  };
}
