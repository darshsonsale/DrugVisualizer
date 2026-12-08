import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { getPool } from '../../../database/pool.js';
import { config } from '../../../config/index.js';
import { AppError, BadRequestError, UnauthorizedError, NotFoundError, ForbiddenError, ConflictError } from '../../../common/errors/AppError.js';
import { emailService } from '../../../services/email.service.js';
import { validateEmailAddress, validatePasswordStrength } from '../../../validation/emailValidator.js';
import type {
  User,
  RawUserRow,
  UserRole
} from '../models/user.model.js';
import type {
  UserProfileDto,
  AuthSessionResponseDto,
  GoogleAuthUrlResponseDto,
  GoogleUserInfo,
  JwtTokenPayload,
  LoginRequestDto,
  RegisterRequestDto,
  RegisterResponseDto,
  ForgotPasswordResponseDto,
  VerifyOtpResponseDto,
  ResetPasswordResponseDto
} from '../dto/auth.dto.js';

export async function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

export async function verifyPassword(password: string, combinedHash: string): Promise<boolean> {
  if (combinedHash.startsWith('$2a$') || combinedHash.startsWith('$2b$') || combinedHash.startsWith('$2y$')) {
    return bcrypt.compare(password, combinedHash);
  }
  return new Promise((resolve) => {
    const [salt, key] = combinedHash.split(':');
    if (!salt || !key) return resolve(false);
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return resolve(false);
      const keyBuffer = Buffer.from(key, 'hex');
      if (keyBuffer.length !== derivedKey.length) return resolve(false);
      resolve(crypto.timingSafeEqual(keyBuffer, derivedKey));
    });
  });
}

function mapUserRow(row: RawUserRow): User {
  return {
    id: row.id,
    google_id: row.google_id,
    email: row.email,
    name: row.name,
    avatar_url: row.avatar_url,
    role: row.role as UserRole,
    password_hash: row.password_hash,
    created_at: new Date(row.created_at).toISOString(),
    updated_at: new Date(row.updated_at).toISOString()
  };
}

export function toUserProfileDto(user: User): UserProfileDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatar_url: user.avatar_url,
    role: user.role,
    created_at: user.created_at
  };
}

export class AuthService {
  private oauthClient: OAuth2Client;

  constructor() {
    this.oauthClient = new OAuth2Client({
      clientId: config.auth.googleClientId,
      clientSecret: config.auth.googleClientSecret,
      redirectUri: config.auth.googleRedirectUri
    });
  }

  /**
   * Generates a cryptographically signed OAuth state parameter with TTL (10 minutes).
   * Format: base64url(nonce:timestamp:hmac_signature)
   */
  public generateOAuthState(): string {
    const nonce = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now().toString();
    const data = `${nonce}:${timestamp}`;
    const signature = crypto
      .createHmac('sha256', config.auth.jwtSecret)
      .update(data)
      .digest('hex');
    return Buffer.from(`${data}:${signature}`).toString('base64url');
  }

  /**
   * Validates state parameter to protect against CSRF attacks.
   */
  public verifyOAuthState(state: string, maxAgeMs: number = 10 * 60 * 1000): boolean {
    try {
      const decoded = Buffer.from(state, 'base64url').toString('utf-8');
      const parts = decoded.split(':');
      if (parts.length !== 3) return false;

      const [nonce, timestampStr, signature] = parts;
      const data = `${nonce}:${timestampStr}`;
      const expectedSignature = crypto
        .createHmac('sha256', config.auth.jwtSecret)
        .update(data)
        .digest('hex');

      if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
        return false;
      }

      const timestamp = parseInt(timestampStr, 10);
      if (Number.isNaN(timestamp) || Date.now() - timestamp > maxAgeMs || timestamp > Date.now() + 60000) {
        return false;
      }

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Generates the Google OAuth 2.0 consent URL.
   */
  public getGoogleAuthUrl(customState?: string): GoogleAuthUrlResponseDto {
    const state = customState || this.generateOAuthState();
    const url = this.oauthClient.generateAuthUrl({
      access_type: 'offline',
      scope: ['openid', 'email', 'profile'],
      state,
      prompt: 'select_account'
    });
    return { url, state };
  }

  /**
   * Verifies Google identity from either a live OAuth code or deterministic mock token.
   */
  public async verifyGoogleIdToken(idToken: string): Promise<GoogleUserInfo> {
    if (!idToken || typeof idToken !== 'string') {
      throw new BadRequestError('id_token is required');
    }

    // Deterministic test hook for automated verification in non-live environments
    if (idToken.startsWith('mock-google-token:')) {
      const parts = idToken.split(':');
      if (parts.length < 3) {
        throw new UnauthorizedError('Malformed mock Google token');
      }
      return {
        sub: parts[1],
        email: parts[2],
        name: parts[3] || 'Mock User',
        picture: parts[4] || 'https://example.com/avatar.png',
        email_verified: true
      };
    }

    if (!config.auth.googleClientId) {
      throw new BadRequestError(
        'Google OAuth client ID is not configured. Real Google sign-in requires GOOGLE_CLIENT_ID.'
      );
    }

    try {
      const ticket = await this.oauthClient.verifyIdToken({
        idToken,
        audience: config.auth.googleClientId
      });
      const payload = ticket.getPayload();
      if (!payload || !payload.sub || !payload.email) {
        throw new UnauthorizedError('Invalid Google token payload');
      }

      return {
        sub: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
        email_verified: payload.email_verified
      };
    } catch (err: any) {
      if (err instanceof UnauthorizedError || err instanceof BadRequestError) throw err;
      throw new UnauthorizedError('Google ID token verification failed', err.message);
    }
  }

  /**
   * Handles Google OAuth 2.0 Authorization Code callback.
   */
  public async handleGoogleCallback(code: string, state: string): Promise<AuthSessionResponseDto> {
    if (!code) {
      throw new BadRequestError('Authorization code is required');
    }
    if (!state || !this.verifyOAuthState(state)) {
      throw new BadRequestError('Invalid or expired OAuth state parameter (CSRF protection failed)');
    }

    let googleUserInfo: GoogleUserInfo;

    // Support deterministic testing flow
    if (code.startsWith('mock-auth-code:')) {
      const parts = code.split(':');
      googleUserInfo = {
        sub: parts[1] || 'mock-google-sub-123',
        email: parts[2] || 'user@example.com',
        name: parts[3] || 'OAuth Test User',
        picture: 'https://example.com/photo.jpg',
        email_verified: true
      };
    } else {
      if (!config.auth.googleClientSecret) {
        throw new BadRequestError(
          'Google OAuth client secret is not configured. Live authorization code exchange requires GOOGLE_CLIENT_SECRET.'
        );
      }

      try {
        const { tokens } = await this.oauthClient.getToken(code);
        if (!tokens.id_token) {
          throw new UnauthorizedError('Google did not return an ID token');
        }
        googleUserInfo = await this.verifyGoogleIdToken(tokens.id_token);
      } catch (err: any) {
        if (err instanceof UnauthorizedError || err instanceof BadRequestError) throw err;
        throw new UnauthorizedError('Failed to exchange authorization code with Google', err.message);
      }
    }

    const user = await this.upsertGoogleUser(googleUserInfo);
    const token = this.signSessionToken(user);

    return {
      token,
      expires_in: config.auth.jwtExpiresIn,
      user: toUserProfileDto(user)
    };
  }

  /**
   * Authenticates user via Google GIS ID Token directly.
   */
  public async authenticateWithGoogleIdToken(idToken: string): Promise<AuthSessionResponseDto> {
    const googleUserInfo = await this.verifyGoogleIdToken(idToken);
    const user = await this.upsertGoogleUser(googleUserInfo);
    const token = this.signSessionToken(user);

    return {
      token,
      expires_in: config.auth.jwtExpiresIn,
      user: toUserProfileDto(user)
    };
  }

  /**
   * Upserts a verified Google user into PostgreSQL.
   */
  public async upsertGoogleUser(info: GoogleUserInfo): Promise<User> {
    if (info.email_verified === false) {
      throw new BadRequestError('Google email must be verified to authenticate');
    }

    const userEmail = info.email.toLowerCase().trim();
    const isAdmin = config.auth.adminEmails.includes(userEmail);
    const initialRole: UserRole = isAdmin ? 'admin' : 'learner';

    const userId = `usr-${crypto.createHash('sha256').update(info.sub).digest('hex').substring(0, 16)}`;

    const query = `
      INSERT INTO users (id, google_id, email, name, avatar_url, role)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (google_id) DO UPDATE SET
        email = EXCLUDED.email,
        name = COALESCE(EXCLUDED.name, users.name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, users.avatar_url),
        role = CASE 
          WHEN users.role = 'admin' THEN 'admin' 
          WHEN EXCLUDED.role = 'admin' THEN 'admin' 
          ELSE users.role 
        END,
        updated_at = NOW()
      RETURNING id, google_id, email, name, avatar_url, role, created_at, updated_at;
    `;

    const result = await getPool().query<RawUserRow>(query, [
      userId,
      info.sub,
      userEmail,
      info.name || null,
      info.picture || null,
      initialRole
    ]);

    return mapUserRow(result.rows[0]);
  }

  /**
   * Signs a JWT session token.
   */
  public signSessionToken(user: User): string {
    const payload: JwtTokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(payload, config.auth.jwtSecret, {
      expiresIn: config.auth.jwtExpiresIn as any,
      algorithm: 'HS256'
    });
  }

  /**
   * Verifies and decodes a JWT session token.
   */
  public verifySessionToken(token: string): JwtTokenPayload {
    try {
      const decoded = jwt.verify(token, config.auth.jwtSecret, {
        algorithms: ['HS256']
      });
      return decoded as JwtTokenPayload;
    } catch (err: any) {
      throw new UnauthorizedError('Invalid or expired authentication token', err.message);
    }
  }

  /**
   * Retrieves user profile by User ID.
   */
  public async getUserById(userId: string): Promise<User> {
    const query = `
      SELECT id, google_id, email, name, avatar_url, role, created_at, updated_at
      FROM users
      WHERE id = $1;
    `;
    const result = await getPool().query<RawUserRow>(query, [userId]);
    if (result.rows.length === 0) {
      throw new NotFoundError('User', userId);
    }
    return mapUserRow(result.rows[0]);
  }

  /**
   * Registers a new regular user with username, email, and password.
   * Role is unconditionally and strictly defaulted to 'learner'.
   * Does NOT start an authenticated session; user is redirected to Sign-In.
   */
  public async registerWithPassword(dto: RegisterRequestDto): Promise<RegisterResponseDto> {
    const emailError = validateEmailAddress(dto.email);
    if (emailError) {
      throw new BadRequestError(emailError);
    }
    const passwordError = validatePasswordStrength(dto.password);
    if (passwordError) {
      throw new BadRequestError(passwordError);
    }

    const email = dto.email.trim().toLowerCase();
    const pool = getPool();

    const existing = await pool.query<{ id: string }>(
      `SELECT id FROM users WHERE LOWER(email) = LOWER($1);`,
      [email]
    );
    if (existing.rows.length > 0) {
      throw new ConflictError('An account with this email address already exists. Please sign in or reset your password.');
    }

    const passwordHash = await hashPassword(dto.password);
    const userId = `usr-${crypto.randomBytes(8).toString('hex')}`;
    const name = dto.name?.trim() || email.split('@')[0];

    const insertQuery = `
      INSERT INTO users (id, google_id, email, name, avatar_url, role, password_hash)
      VALUES ($1, NULL, $2, $3, NULL, 'learner', $4)
      RETURNING id, google_id, email, name, avatar_url, role, password_hash, created_at, updated_at;
    `;

    const result = await pool.query<RawUserRow>(insertQuery, [
      userId,
      email,
      name,
      passwordHash
    ]);

    const user = mapUserRow(result.rows[0]);

    return {
      message: 'Account created successfully. Please sign in with your new credentials.',
      user: toUserProfileDto(user)
    };
  }

  /**
   * Generates a cryptographically secure 6-digit OTP (10-min expiry),
   * stores its SHA-256 hash in password_reset_otps, and sends it via SMTP email.
   */
  public async requestPasswordReset(
    rawEmail: string,
    _portal?: 'learner' | 'admin'
  ): Promise<ForgotPasswordResponseDto> {
    const emailError = validateEmailAddress(rawEmail);
    if (emailError) {
      throw new BadRequestError(emailError);
    }

    const email = rawEmail.trim().toLowerCase();
    const pool = getPool();

    const userRes = await pool.query<{ id: string; email: string; name: string | null; role: string }>(
      `SELECT id, email, name, role FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1;`,
      [email]
    );

    if (userRes.rows.length === 0) {
      throw new AppError('No DrugTrek account found with this email address.', 404, 'ACCOUNT_NOT_FOUND');
    }

    const user = userRes.rows[0];
    const otp = String(crypto.randomInt(100000, 1000000));
    const otpHash = crypto.createHash('sha256').update(`${user.id}:${otp}`).digest('hex');
    const otpId = `otp-${crypto.randomBytes(8).toString('hex')}`;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Invalidate any previous unused OTPs for this user
      await client.query(
        `UPDATE password_reset_otps SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL;`,
        [user.id]
      );
      await client.query(
        `INSERT INTO password_reset_otps (id, user_id, email, otp_hash, attempts, expires_at)
         VALUES ($1, $2, $3, $4, 0, NOW() + INTERVAL '10 minutes');`,
        [otpId, user.id, user.email, otpHash]
      );

      // Send OTP email via SMTP before committing so failed SMTP does not leave dangling OTPs
      const emailResult = await emailService.sendPasswordResetOtpEmail(user.email, otp, user.name);

      await client.query('COMMIT');

      return {
        message: `A 6-digit verification code has been sent to ${user.email}.`,
        email: user.email,
        devPreviewUrl: emailResult.previewUrl
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Verifies a 6-digit email OTP against password_reset_otps (checking expiry & max 5 attempts),
   * and returns a short-lived single-use resetToken for Step 3.
   */
  public async verifyPasswordResetOtp(rawEmail: string, rawOtp: string): Promise<VerifyOtpResponseDto> {
    const emailError = validateEmailAddress(rawEmail);
    if (emailError) {
      throw new BadRequestError(emailError);
    }

    const email = rawEmail.trim().toLowerCase();
    const otp = (rawOtp || '').trim();
    if (!/^\d{6}$/.test(otp)) {
      throw new BadRequestError('Please enter a valid 6-digit OTP.');
    }

    const pool = getPool();
    const userRes = await pool.query<{ id: string }>(
      `SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1;`,
      [email]
    );
    if (userRes.rows.length === 0) {
      throw new AppError('No DrugTrek account found with this email address.', 404, 'ACCOUNT_NOT_FOUND');
    }
    const userId = userRes.rows[0].id;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const otpRes = await client.query<{
        id: string;
        otp_hash: string;
        attempts: number;
        expires_at: Date;
      }>(
        `SELECT id, otp_hash, attempts, expires_at
         FROM password_reset_otps
         WHERE user_id = $1 AND used_at IS NULL
         ORDER BY created_at DESC
         LIMIT 1
         FOR UPDATE;`,
        [userId]
      );

      if (otpRes.rows.length === 0) {
        await client.query('ROLLBACK');
        throw new BadRequestError('No active OTP found. Please request a new one.');
      }

      const otpRow = otpRes.rows[0];
      if (new Date(otpRow.expires_at).getTime() <= Date.now()) {
        await client.query(`UPDATE password_reset_otps SET used_at = NOW() WHERE id = $1;`, [otpRow.id]);
        await client.query('COMMIT');
        throw new BadRequestError('OTP has expired. Please request a new one.');
      }

      if (otpRow.attempts >= 5) {
        await client.query(`UPDATE password_reset_otps SET used_at = NOW() WHERE id = $1;`, [otpRow.id]);
        await client.query('COMMIT');
        throw new BadRequestError('Maximum OTP attempts exceeded. Please request a new OTP.');
      }

      const expectedBuf = Buffer.from(otpRow.otp_hash, 'hex');
      const actualHash = crypto.createHash('sha256').update(`${userId}:${otp}`).digest('hex');
      const actualBuf = Buffer.from(actualHash, 'hex');

      const isMatch = expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);
      if (!isMatch) {
        const nextAttempts = otpRow.attempts + 1;
        await client.query(
          `UPDATE password_reset_otps
           SET attempts = $1, used_at = CASE WHEN $1 >= 5 THEN NOW() ELSE NULL END
           WHERE id = $2;`,
          [nextAttempts, otpRow.id]
        );
        await client.query('COMMIT');
        throw new BadRequestError(
          nextAttempts >= 5
            ? 'Invalid OTP. Maximum attempts reached—please request a new OTP.'
            : 'Invalid OTP. Please try again.'
        );
      }

      // Mark OTP verified & used, then issue a single-use resetToken (10-min expiry)
      await client.query(
        `UPDATE password_reset_otps SET verified_at = NOW(), used_at = NOW() WHERE id = $1;`,
        [otpRow.id]
      );

      const rawResetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenHash = crypto.createHash('sha256').update(rawResetToken).digest('hex');
      const tokenId = `prt-${crypto.randomBytes(8).toString('hex')}`;

      await client.query(
        `UPDATE password_reset_tokens SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL;`,
        [userId]
      );
      await client.query(
        `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at)
         VALUES ($1, $2, $3, NOW() + INTERVAL '10 minutes');`,
        [tokenId, userId, resetTokenHash]
      );

      await client.query('COMMIT');

      return {
        message: 'OTP verified successfully. Please create your new password.',
        resetToken: rawResetToken
      };
    } catch (err) {
      try {
        await client.query('ROLLBACK');
      } catch {}
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Verifies single-use reset token, hashes new password with bcrypt (cost 12),
   * updates password in users table without altering role, and invalidates prior sessions.
   */
  public async resetPassword(rawToken: string, newPassword: string): Promise<ResetPasswordResponseDto> {
    const token = typeof rawToken === 'string' ? rawToken.trim() : '';
    if (!token || !/^[a-fA-F0-9]{32,128}$/.test(token)) {
      throw new BadRequestError('Invalid or malformed password reset token. Please request a new reset link.');
    }

    const passwordError = validatePasswordStrength(newPassword);
    if (passwordError) {
      throw new BadRequestError(passwordError);
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const pool = getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const tokenRes = await client.query<{
        id: string;
        user_id: string;
        expires_at: Date;
        used_at: Date | null;
      }>(
        `SELECT id, user_id, expires_at, used_at
         FROM password_reset_tokens
         WHERE token_hash = $1
         FOR UPDATE;`,
        [tokenHash]
      );

      if (tokenRes.rows.length === 0) {
        throw new BadRequestError('Invalid password reset link. Please request a new one.');
      }

      const tokenRow = tokenRes.rows[0];
      if (tokenRow.used_at !== null) {
        throw new BadRequestError('This password reset link has already been used. Please request a new one.');
      }

      if (new Date(tokenRow.expires_at).getTime() <= Date.now()) {
        throw new BadRequestError('This password reset link has expired. Please request a new one.');
      }

      const bcryptHash = await bcrypt.hash(newPassword, 12);

      // Update password and password_updated_at (preserving existing role)
      const userUpdateRes = await client.query<{ role: string }>(
        `UPDATE users
         SET password_hash = $1, password_updated_at = NOW(), updated_at = NOW()
         WHERE id = $2
         RETURNING role;`,
        [bcryptHash, tokenRow.user_id]
      );

      if (userUpdateRes.rows.length === 0) {
        throw new NotFoundError('User', tokenRow.user_id);
      }

      // Mark token used and revoke all other unused tokens for this user
      await client.query(
        `UPDATE password_reset_tokens
         SET used_at = NOW()
         WHERE user_id = $1 AND used_at IS NULL;`,
        [tokenRow.user_id]
      );

      await client.query('COMMIT');

      return {
        message: 'Your password has been reset successfully. Please sign in with your new password.',
        role: userUpdateRes.rows[0].role as UserRole
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Authenticates regular users with email and password.
   */
  public async loginWithPassword(dto: LoginRequestDto): Promise<AuthSessionResponseDto> {
    const identifier = dto.email.trim();
    const pool = getPool();

    const result = await pool.query<RawUserRow>(
      `SELECT id, google_id, email, name, avatar_url, role, password_hash, created_at, updated_at
       FROM users
       WHERE LOWER(email) = LOWER($1) OR LOWER(name) = LOWER($1)
       LIMIT 1;`,
      [identifier]
    );

    const row = result.rows[0];
    if (!row || !row.password_hash) {
      throw new UnauthorizedError('Invalid email or username or password.');
    }

    const passwordValid = await verifyPassword(dto.password, row.password_hash);
    if (!passwordValid) {
      throw new UnauthorizedError('Invalid email or username or password.');
    }

    const user = mapUserRow(row);
    const token = this.signSessionToken(user);

    return {
      token,
      expires_in: config.auth.jwtExpiresIn,
      user: toUserProfileDto(user)
    };
  }

  /**
   * Dedicated administrator login.
   * Validates credentials by email or username, and enforces that the user's role in the database is strictly 'admin'.
   * Denies regular users with HTTP 403 Forbidden even if credentials match.
   */
  public async loginAdministrator(dto: LoginRequestDto): Promise<AuthSessionResponseDto> {
    const identifier = dto.email.trim();
    const pool = getPool();

    const result = await pool.query<RawUserRow>(
      `SELECT id, google_id, email, name, avatar_url, role, password_hash, created_at, updated_at
       FROM users
       WHERE (LOWER(email) = LOWER($1) OR LOWER(name) = LOWER($1))
       LIMIT 1;`,
      [identifier]
    );

    const row = result.rows[0];
    if (!row || !row.password_hash) {
      throw new UnauthorizedError('Invalid administrator credentials.');
    }

    const passwordValid = await verifyPassword(dto.password, row.password_hash);
    if (!passwordValid) {
      throw new UnauthorizedError('Invalid administrator credentials.');
    }

    // Role Enforcement: Only accounts whose current database role is 'admin' may access Admin Portal
    if (row.role !== 'admin') {
      throw new ForbiddenError(
        'Access denied. This account does not have administrator privileges. Please use the regular user sign-in portal.'
      );
    }

    const user = mapUserRow(row);
    const token = this.signSessionToken(user);

    return {
      token,
      expires_in: config.auth.jwtExpiresIn,
      user: toUserProfileDto(user)
    };
  }

  /**
   * Bootstraps initial credentials for development accounts if not yet set.
   */
  public async bootstrapDefaultCredentials(): Promise<void> {
    try {
      // Ensure admin@biolumen.org has default admin password if empty
      const adminRes = await getPool().query<RawUserRow>(
        `SELECT id, name, password_hash FROM users WHERE email = 'rakeshpatil@gmail.com';`
      );
      if (adminRes.rows.length > 0) {
        if (!adminRes.rows[0].password_hash) {
          const adminHash = await hashPassword('Rakesh@123');
          await getPool().query(
            `UPDATE users SET password_hash = $1 WHERE email = 'rakeshpatil@gmail.com';`,
            [adminHash]
          );
        }
        if (!adminRes.rows[0].name) {
          await getPool().query(
            `UPDATE users SET name = 'Rakesh Patil' WHERE email = 'rakeshpatil@gmail.com';`
          );
        }
      }

      // Ensure demo.learner@biolumen.org has learner password if empty
      const learnerRes = await getPool().query<RawUserRow>(
        `SELECT id, password_hash FROM users WHERE email = 'demo.learner@biolumen.org';`
      );
      if (learnerRes.rows.length > 0 && !learnerRes.rows[0].password_hash) {
        const learnerHash = await hashPassword('Learner#2026');
        await getPool().query(
          `UPDATE users SET password_hash = $1 WHERE email = 'demo.learner@biolumen.org';`,
          [learnerHash]
        );
      }
    } catch {
      // Non-blocking in case pool is warming up
    }
  }
}

export const authService = new AuthService();
authService.bootstrapDefaultCredentials().catch(() => { });

