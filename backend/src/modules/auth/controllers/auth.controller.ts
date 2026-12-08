import type { Request, Response, NextFunction } from 'express';
import { authService, toUserProfileDto } from '../services/auth.service.js';
import { config } from '../../../config/index.js';
import { UnauthorizedError, BadRequestError } from '../../../common/errors/AppError.js';
import type { ApiResponse } from '../../../common/types/index.js';
import type {
  AuthSessionResponseDto,
  GoogleAuthUrlResponseDto,
  UserProfileDto,
  RegisterResponseDto,
  ForgotPasswordResponseDto,
  VerifyOtpResponseDto,
  ResetPasswordResponseDto
} from '../dto/auth.dto.js';

const SESSION_COOKIE_NAME = 'drugtrek_session';

function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/'
  });
}

export class AuthController {
  /**
   * GET /api/v1/auth/google/url
   * Returns Google OAuth consent URL and CSRF state parameter.
   */
  public async getGoogleAuthUrl(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stateParam = typeof req.query.state === 'string' ? req.query.state : undefined;
      const data: GoogleAuthUrlResponseDto = authService.getGoogleAuthUrl(stateParam);
      const response: ApiResponse<GoogleAuthUrlResponseDto> = {
        success: true,
        data,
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
   * GET /api/v1/auth/google/callback
   * Processes OAuth 2.0 Authorization Code callback from Google.
   */
  public async handleGoogleCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const code = typeof req.query.code === 'string' ? req.query.code : '';
      const state = typeof req.query.state === 'string' ? req.query.state : '';

      if (!code) {
        throw new BadRequestError('Missing authorization code in query parameters');
      }

      const session: AuthSessionResponseDto = await authService.handleGoogleCallback(code, state);
      setSessionCookie(res, session.token);

      // If browser navigated directly (popup or redirect), deliver session via postMessage/redirect
      const acceptsHtml = req.headers['accept']?.includes('text/html');
      if (acceptsHtml && !req.xhr) {
        const safeSession = JSON.stringify(session);
        const html = `<!DOCTYPE html>
<html>
<head><title>Authentication Complete</title></head>
<body style="background:#0D141D;color:#E1E7EF;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
  <div style="text-align:center;">
    <h3 style="color:#00E5FF;">Authentication Successful</h3>
    <p>Completing sign in, please wait...</p>
  </div>
  <script>
    const session = ${safeSession};
    if (window.opener) {
      window.opener.postMessage({ type: 'DRUG_VISUALIZER_AUTH_SUCCESS', session }, '*');
      window.close();
    } else {
      window.location.href = '/?auth_token=' + encodeURIComponent(session.token);
    }
  </script>
</body>
</html>`;
        res.status(200).type('html').send(html);
        return;
      }

      const response: ApiResponse<AuthSessionResponseDto> = {
        success: true,
        data: session,
        meta: {
          timestamp: new Date().toISOString()
        }
      };
      res.status(200).json(response);
    } catch (err) {
      const acceptsHtml = req.headers['accept']?.includes('text/html');
      if (acceptsHtml && !req.xhr) {
        const errorMsg = (err as Error).message || 'Authentication failed';
        const html = `<!DOCTYPE html>
<html>
<head><title>Authentication Failed</title></head>
<body style="background:#0D141D;color:#E1E7EF;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
  <div style="text-align:center;">
    <h3 style="color:#FF5252;">Authentication Failed</h3>
    <p>${errorMsg}</p>
  </div>
  <script>
    if (window.opener) {
      window.opener.postMessage({ type: 'DRUG_VISUALIZER_AUTH_ERROR', error: ${JSON.stringify(errorMsg)} }, '*');
      setTimeout(() => window.close(), 3000);
    }
  </script>
</body>
</html>`;
        res.status(400).type('html').send(html);
        return;
      }
      next(err);
    }
  }

  /**
   * POST /api/v1/auth/google/verify
   * Authenticates user via Google Identity Services (GIS) ID Token.
   */
  public async verifyGoogleIdToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const idToken = req.body?.id_token || req.body?.idToken;
      if (!idToken || typeof idToken !== 'string') {
        throw new BadRequestError('id_token is required in request body');
      }

      const session: AuthSessionResponseDto = await authService.authenticateWithGoogleIdToken(idToken);
      setSessionCookie(res, session.token);
      const response: ApiResponse<AuthSessionResponseDto> = {
        success: true,
        data: session,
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
   * GET /api/v1/auth/me
   * Retrieves profile of current authenticated user.
   */
  public async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.auth?.userId;
      if (!userId) {
        throw new UnauthorizedError('Authentication required to retrieve user profile');
      }

      const user = await authService.getUserById(userId);
      const response: ApiResponse<UserProfileDto> = {
        success: true,
        data: toUserProfileDto(user),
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
   * POST /api/v1/auth/register
   * Registers a new regular user with username, email, and password.
   * Does NOT set a session cookie; user must sign in after registration.
   */
  public async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const registration = await authService.registerWithPassword(req.body);
      const response: ApiResponse<RegisterResponseDto> = {
        success: true,
        data: registration,
        meta: {
          timestamp: new Date().toISOString()
        }
      };
      res.status(201).json(response);
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/v1/auth/forgot-password
   * Requests a single-use password reset token.
   */
  public async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.requestPasswordReset(req.body.email, req.body.portal);
      const response: ApiResponse<ForgotPasswordResponseDto> = {
        success: true,
        data: result,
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
   * POST /api/v1/auth/verify-otp
   * Verifies a 6-digit email OTP and returns a short-lived single-use resetToken.
   */
  public async verifyOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.verifyPasswordResetOtp(req.body.email, req.body.otp);
      const response: ApiResponse<VerifyOtpResponseDto> = {
        success: true,
        data: result,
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
   * POST /api/v1/auth/reset-password
   * Verifies reset token, updates password with bcrypt, and clears active session cookie.
   */
  public async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.resetPassword(req.body.token, req.body.newPassword);
      clearSessionCookie(res);
      const response: ApiResponse<ResetPasswordResponseDto> = {
        success: true,
        data: result,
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
   * POST /api/v1/auth/login
   * Authenticates regular users with email and password.
   */
  public async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const session = await authService.loginWithPassword(req.body);
      setSessionCookie(res, session.token);
      const response: ApiResponse<AuthSessionResponseDto> = {
        success: true,
        data: session,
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
   * POST /api/v1/auth/admin/login
   * Dedicated administrator authentication. Enforces database 'admin' role.
   */
  public async loginAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const session = await authService.loginAdministrator(req.body);
      setSessionCookie(res, session.token);
      const response: ApiResponse<AuthSessionResponseDto> = {
        success: true,
        data: session,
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
   * POST /api/v1/auth/logout
   * Safe logout endpoint to signal session termination and clear session cookie.
   */
  public async logout(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      clearSessionCookie(res);
      const response: ApiResponse<{ message: string }> = {
        success: true,
        data: {
          message: 'Logged out successfully'
        },
        meta: {
          timestamp: new Date().toISOString()
        }
      };
      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  }
}

export const authController = new AuthController();
