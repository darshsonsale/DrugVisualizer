import type { UserRole } from '../models/user.model.js';

export interface UserProfileDto {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

export interface AuthSessionResponseDto {
  token: string;
  expires_in: string;
  user: UserProfileDto;
}

export interface GoogleVerifyTokenDto {
  id_token: string;
}

export interface GoogleAuthUrlResponseDto {
  url: string;
  state: string;
}

export interface GoogleUserInfo {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
  email_verified?: boolean;
}

export interface JwtTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface RegisterRequestDto {
  email: string;
  password: string;
  name?: string;
}

export interface RegisterResponseDto {
  message: string;
  user: UserProfileDto;
}

export interface ForgotPasswordRequestDto {
  email: string;
  portal?: 'learner' | 'admin';
}

export interface ForgotPasswordResponseDto {
  message: string;
  dev_reset_url?: string;
}

export interface ForgotPasswordResponseDto {
  message: string;
  email?: string;
  devPreviewUrl?: string;
}

export interface VerifyOtpRequestDto {
  email: string;
  otp: string;
}

export interface VerifyOtpResponseDto {
  message: string;
  resetToken: string;
}

export interface ResetPasswordRequestDto {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResponseDto {
  message: string;
  role: UserRole;
}

