import type { Schema, ValidationResult } from '../validator.js';
import { validateEmailAddress, validatePasswordStrength } from '../emailValidator.js';

export const googleVerifyBodySchema: Schema<{ idToken?: string; id_token?: string }> = {
  parse(input: unknown, path = 'body'): ValidationResult<{ idToken?: string; id_token?: string }> {
    if (!input || typeof input !== 'object') {
      return {
        success: false,
        issues: [{ field: path, message: `${path} must be an object`, code: 'INVALID_TYPE' }]
      };
    }
    const obj = input as Record<string, unknown>;
    const token = (typeof obj.idToken === 'string' ? obj.idToken : typeof obj.id_token === 'string' ? obj.id_token : '').trim();

    if (!token) {
      return {
        success: false,
        issues: [{ field: 'id_token', message: 'Google ID token (id_token or idToken) is required', code: 'REQUIRED' }]
      };
    }
    if (token.length < 10) {
      return {
        success: false,
        issues: [{ field: 'id_token', message: 'Token is too short', code: 'TOO_SHORT' }]
      };
    }
    if (token.length > 8192) {
      return {
        success: false,
        issues: [{ field: 'id_token', message: 'Token exceeds maximum length', code: 'TOO_LONG' }]
      };
    }
    return {
      success: true,
      data: {
        idToken: token,
        id_token: token
      }
    };
  }
};

export const loginBodySchema: Schema<{ email: string; password: string }> = {
  parse(input: unknown, path = 'body'): ValidationResult<{ email: string; password: string }> {
    if (!input || typeof input !== 'object') {
      return {
        success: false,
        issues: [{ field: path, message: `${path} must be an object`, code: 'INVALID_TYPE' }]
      };
    }
    const obj = input as Record<string, unknown>;
    const rawIdentifier = (
      typeof obj.email === 'string'
        ? obj.email
        : typeof obj.username === 'string'
        ? obj.username
        : typeof (obj as any).identifier === 'string'
        ? (obj as any).identifier
        : ''
    ).trim();
    const password = typeof obj.password === 'string' ? obj.password : '';

    const issues = [];
    if (!rawIdentifier) {
      issues.push({ field: 'email', message: 'Email address or username is required.', code: 'REQUIRED' });
    } else if (rawIdentifier.includes('@')) {
      const emailErr = validateEmailAddress(rawIdentifier);
      if (emailErr) {
        issues.push({ field: 'email', message: emailErr, code: 'INVALID_FORMAT' });
      }
    } else if (rawIdentifier.length < 2) {
      issues.push({ field: 'email', message: 'Username must be at least 2 characters long.', code: 'TOO_SHORT' });
    } else if (rawIdentifier.length > 255) {
      issues.push({ field: 'email', message: 'Email address or username exceeds maximum length of 255 characters.', code: 'TOO_LONG' });
    }

    if (!password) {
      issues.push({ field: 'password', message: 'Password is required.', code: 'REQUIRED' });
    } else if (password.length < 6) {
      issues.push({ field: 'password', message: 'Password must be at least 6 characters long.', code: 'TOO_SHORT' });
    } else if (password.length > 128) {
      issues.push({ field: 'password', message: 'Password exceeds maximum length of 128 characters.', code: 'TOO_LONG' });
    }

    if (issues.length > 0) {
      return { success: false, issues };
    }

    return {
      success: true,
      data: {
        email: rawIdentifier,
        password
      }
    };
  }
};

export const registerBodySchema: Schema<{ email: string; password: string; name?: string }> = {
  parse(input: unknown, path = 'body'): ValidationResult<{ email: string; password: string; name?: string }> {
    if (!input || typeof input !== 'object') {
      return {
        success: false,
        issues: [{ field: path, message: `${path} must be an object`, code: 'INVALID_TYPE' }]
      };
    }
    const obj = input as Record<string, unknown>;
    const rawEmail = typeof obj.email === 'string' ? obj.email : '';
    const email = rawEmail.trim().toLowerCase();
    const password = typeof obj.password === 'string' ? obj.password : '';
    const confirmPassword =
      typeof obj.confirmPassword === 'string'
        ? obj.confirmPassword
        : typeof obj.confirm_password === 'string'
        ? obj.confirm_password
        : undefined;
    const rawName = typeof obj.name === 'string' ? obj.name.trim() : undefined;

    const issues = [];
    const emailError = validateEmailAddress(rawEmail);
    if (emailError) {
      issues.push({
        field: 'email',
        message: emailError,
        code: email ? 'INVALID_FORMAT' : 'REQUIRED'
      });
    }

    const passwordError = validatePasswordStrength(password);
    if (passwordError) {
      issues.push({
        field: 'password',
        message: passwordError,
        code: !password ? 'REQUIRED' : password.length < 8 ? 'TOO_SHORT' : password.length > 128 ? 'TOO_LONG' : 'WEAK_PASSWORD'
      });
    }

    if (confirmPassword !== undefined && confirmPassword !== password) {
      issues.push({
        field: 'confirmPassword',
        message: 'Confirm password does not match your password.',
        code: 'PASSWORD_MISMATCH'
      });
    }

    if (rawName !== undefined && rawName.length > 0) {
      if (rawName.length < 2) {
        issues.push({ field: 'name', message: 'Full name must be at least 2 characters long.', code: 'TOO_SHORT' });
      } else if (rawName.length > 100) {
        issues.push({ field: 'name', message: 'Name cannot exceed 100 characters.', code: 'TOO_LONG' });
      }
    }

    if (issues.length > 0) {
      return { success: false, issues };
    }

    return {
      success: true,
      data: {
        email,
        password,
        name: rawName || undefined
      }
    };
  }
};

export const forgotPasswordBodySchema: Schema<{ email: string; portal?: 'learner' | 'admin' }> = {
  parse(input: unknown, path = 'body'): ValidationResult<{ email: string; portal?: 'learner' | 'admin' }> {
    if (!input || typeof input !== 'object') {
      return {
        success: false,
        issues: [{ field: path, message: `${path} must be an object`, code: 'INVALID_TYPE' }]
      };
    }
    const obj = input as Record<string, unknown>;
    const rawEmail = typeof obj.email === 'string' ? obj.email : '';
    const email = rawEmail.trim().toLowerCase();
    const rawPortal = typeof obj.portal === 'string' ? obj.portal.trim().toLowerCase() : undefined;

    const issues = [];
    const emailError = validateEmailAddress(rawEmail);
    if (emailError) {
      issues.push({
        field: 'email',
        message: emailError,
        code: email ? 'INVALID_FORMAT' : 'REQUIRED'
      });
    }

    if (rawPortal !== undefined && rawPortal !== 'learner' && rawPortal !== 'admin') {
      issues.push({
        field: 'portal',
        message: "Portal must be either 'learner' or 'admin'.",
        code: 'INVALID_ENUM_VALUE'
      });
    }

    if (issues.length > 0) {
      return { success: false, issues };
    }

    return {
      success: true,
      data: {
        email,
        portal: rawPortal as 'learner' | 'admin' | undefined
      }
    };
  }
};

export const verifyOtpBodySchema: Schema<{ email: string; otp: string }> = {
  parse(input: unknown, path = 'body'): ValidationResult<{ email: string; otp: string }> {
    if (!input || typeof input !== 'object') {
      return {
        success: false,
        issues: [{ field: path, message: `${path} must be an object`, code: 'INVALID_TYPE' }]
      };
    }
    const obj = input as Record<string, unknown>;
    const rawEmail = typeof obj.email === 'string' ? obj.email : '';
    const email = rawEmail.trim().toLowerCase();
    const otp = typeof obj.otp === 'string' ? obj.otp.trim() : '';

    const issues = [];
    const emailError = validateEmailAddress(rawEmail);
    if (emailError) {
      issues.push({
        field: 'email',
        message: emailError,
        code: email ? 'INVALID_FORMAT' : 'REQUIRED'
      });
    }

    if (!otp) {
      issues.push({
        field: 'otp',
        message: '6-digit OTP is required.',
        code: 'REQUIRED'
      });
    } else if (!/^\d{6}$/.test(otp)) {
      issues.push({
        field: 'otp',
        message: 'OTP must be a valid 6-digit number.',
        code: 'INVALID_FORMAT'
      });
    }

    if (issues.length > 0) {
      return { success: false, issues };
    }

    return {
      success: true,
      data: { email, otp }
    };
  }
};

export const resetPasswordBodySchema: Schema<{ token: string; newPassword: string; confirmPassword: string }> = {
  parse(input: unknown, path = 'body'): ValidationResult<{ token: string; newPassword: string; confirmPassword: string }> {
    if (!input || typeof input !== 'object') {
      return {
        success: false,
        issues: [{ field: path, message: `${path} must be an object`, code: 'INVALID_TYPE' }]
      };
    }
    const obj = input as Record<string, unknown>;
    const token =
      typeof obj.token === 'string'
        ? obj.token.trim()
        : typeof obj.resetToken === 'string'
        ? obj.resetToken.trim()
        : '';
    const newPassword =
      typeof obj.newPassword === 'string'
        ? obj.newPassword
        : typeof obj.password === 'string'
        ? obj.password
        : '';
    const confirmPassword =
      typeof obj.confirmPassword === 'string'
        ? obj.confirmPassword
        : typeof obj.confirm_password === 'string'
        ? obj.confirm_password
        : '';

    const issues = [];
    if (!token) {
      issues.push({ field: 'token', message: 'Password reset token is required.', code: 'REQUIRED' });
    } else if (!/^[a-fA-F0-9]{32,128}$/.test(token)) {
      issues.push({ field: 'token', message: 'Password reset token is malformed or invalid.', code: 'INVALID_FORMAT' });
    }

    const passwordError = validatePasswordStrength(newPassword);
    if (passwordError) {
      issues.push({
        field: 'newPassword',
        message: passwordError,
        code: !newPassword ? 'REQUIRED' : newPassword.length < 8 ? 'TOO_SHORT' : 'WEAK_PASSWORD'
      });
    }

    if (!confirmPassword) {
      issues.push({ field: 'confirmPassword', message: 'Please confirm your new password.', code: 'REQUIRED' });
    } else if (confirmPassword !== newPassword) {
      issues.push({
        field: 'confirmPassword',
        message: 'Passwords do not match. Please re-enter the same new password.',
        code: 'PASSWORD_MISMATCH'
      });
    }

    if (issues.length > 0) {
      return { success: false, issues };
    }

    return {
      success: true,
      data: {
        token,
        newPassword,
        confirmPassword
      }
    };
  }
};

