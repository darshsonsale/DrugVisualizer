import type { Request, Response, NextFunction } from 'express';
import { config } from '../../config/index.js';
import { authService } from '../../modules/auth/services/auth.service.js';
import { UnauthorizedError } from '../errors/AppError.js';

export interface AuthContext {
  userId: string;
  email?: string;
  role?: string;
  isDevAuth?: boolean;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext | null;
    }
  }
}

function extractCookieToken(cookieHeader: string | undefined, cookieName: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIndex = pair.indexOf('=');
    if (eqIndex === -1) continue;
    const key = pair.slice(0, eqIndex).trim();
    if (key === cookieName) {
      const rawVal = pair.slice(eqIndex + 1).trim();
      try {
        return decodeURIComponent(rawVal);
      } catch {
        return rawVal;
      }
    }
  }
  return null;
}

/**
 * Authentication Context Middleware
 *
 * Resolves caller identity:
 * 1. Checks 'Authorization: Bearer <jwt>' header. Verifies token cryptographically.
 *    If an invalid/expired token is provided, returns HTTP 401 Unauthorized.
 * 2. Checks 'drugtrek_session' HTTP-only session cookie if no Bearer header is present.
 * 3. If no Bearer/cookie token and in non-production environment: allows 'X-Dev-User-Id'
 *    bridge to preserve backward-compatible automated integration testing.
 * 4. Otherwise: defaults caller to anonymous ('req.auth = null').
 */
export function authContextMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers['authorization'];

  // 1. Process Bearer token if supplied
  if (typeof authHeader === 'string' && authHeader.trim().length > 0) {
    const parts = authHeader.split(' ');
    if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
      const token = parts[1].trim();
      try {
        const payload = authService.verifySessionToken(token);
        req.auth = {
          userId: payload.sub,
          email: payload.email,
          role: payload.role,
          isDevAuth: false
        };
        return next();
      } catch (err: any) {
        return next(err);
      }
    } else {
      return next(new UnauthorizedError('Invalid authorization header format. Expected "Bearer <token>"'));
    }
  }

  // 2. Process HTTP-only session cookie if present
  const cookieToken = extractCookieToken(req.headers['cookie'], 'drugtrek_session');
  if (cookieToken) {
    try {
      const payload = authService.verifySessionToken(cookieToken);
      req.auth = {
        userId: payload.sub,
        email: payload.email,
        role: payload.role,
        isDevAuth: false
      };
      return next();
    } catch {
      // Stale/expired cookie: treat as anonymous so public routes still function
      req.auth = null;
      return next();
    }
  }

  // 3. Non-production development bridge for automated testing
  if (!config.isProduction) {
    const devUserId = req.headers['x-dev-user-id'];
    if (typeof devUserId === 'string' && devUserId.trim().length > 0) {
      req.auth = {
        userId: devUserId.trim(),
        isDevAuth: true
      };
      return next();
    }
  }

  // 3. Anonymous caller
  req.auth = null;
  next();
}

/**
 * Route protection middleware requiring authenticated context.
 */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth?.userId) {
    return next(new UnauthorizedError('Authentication required to access this resource'));
  }
  next();
}
