/**
 * DrugTrek — Frontend Validation Utilities
 * Mirrors backend schema validation rules and surfaces specific, field-level inline errors.
 */

import { ApiError } from '../api/client';

export function validateEmailAddress(rawEmail: unknown): string | null {
  if (typeof rawEmail !== 'string') {
    return 'Email address must be a valid text string.';
  }

  const email = rawEmail.trim();
  if (!email) {
    return 'Email address is required.';
  }

  if (email.length > 254) {
    return 'Email address cannot exceed 254 characters.';
  }

  if (/\s/.test(email)) {
    return 'Email address cannot contain spaces.';
  }

  const atCount = (email.match(/@/g) || []).length;
  if (atCount === 0) {
    return "Email must include an '@' symbol and a domain (e.g., name@example.com).";
  }
  if (atCount > 1) {
    return "Email address cannot contain multiple '@' symbols.";
  }

  const atIndex = email.indexOf('@');
  const localPart = email.slice(0, atIndex);
  const domainPart = email.slice(atIndex + 1);

  if (!localPart) {
    return "Email is missing the username before '@'.";
  }
  if (localPart.length > 64) {
    return "Email username before '@' cannot exceed 64 characters.";
  }
  if (localPart.startsWith('.') || localPart.endsWith('.')) {
    return "Email username cannot start or end with a dot ('.').";
  }
  if (localPart.includes('..')) {
    return "Email username cannot contain consecutive dots ('..').";
  }
  if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(localPart)) {
    return "Email username before '@' contains invalid characters.";
  }

  if (!domainPart) {
    return "Email is missing the domain after '@'.";
  }
  if (domainPart.includes(',')) {
    return "Email domain contains an invalid separator (','). Use '.' instead.";
  }
  if (domainPart.startsWith('.')) {
    return "Email is missing the domain name before '.'.";
  }
  if (domainPart.endsWith('.')) {
    return "Email address cannot end with a trailing dot ('.').";
  }
  if (domainPart.includes('..')) {
    return "Email domain cannot contain consecutive dots ('..').";
  }
  if (!/^[a-zA-Z0-9.-]+$/.test(domainPart)) {
    return 'Email domain contains invalid characters. Only letters, numbers, hyphens, and dots are allowed.';
  }
  if (!domainPart.includes('.')) {
    return 'Email domain must include an extension (e.g., .com, .edu).';
  }

  const labels = domainPart.split('.');
  for (let i = 0; i < labels.length; i++) {
    const label = labels[i];
    if (!label) {
      return 'Email domain cannot contain empty segments between dots.';
    }
    if (label.startsWith('-') || label.endsWith('-')) {
      return "Email domain labels cannot start or end with a hyphen ('-').";
    }
    if (label.length > 63) {
      return 'Each domain label cannot exceed 63 characters.';
    }
    if (i < labels.length - 1) {
      if (/^\d+$/.test(label)) {
        return 'Email domain name cannot be purely numeric.';
      }
      if (/^\d/.test(label)) {
        return `Email domain name ('${label}') cannot start with a number.`;
      }
    }
  }

  const tld = labels[labels.length - 1];
  if (tld.length < 2) {
    return "Top-level domain (e.g., '.com') must be at least 2 characters long.";
  }
  if (!/^[a-zA-Z]{2,}$/.test(tld)) {
    return "Top-level domain must contain only letters (e.g., '.com', '.edu').";
  }

  return null;
}

export function validateSignInIdentifier(rawIdentifier: string): string | null {
  const trimmed = rawIdentifier.trim();
  if (!trimmed) {
    return 'Email address or username is required.';
  }
  if (trimmed.includes('@')) {
    return validateEmailAddress(rawIdentifier);
  }
  if (trimmed.length < 2) {
    return 'Username must be at least 2 characters long.';
  }
  if (trimmed.length > 255) {
    return 'Email address or username cannot exceed 255 characters.';
  }
  return null;
}

export function validateSignInPassword(password: string): string | null {
  if (!password) {
    return 'Password is required.';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (password.length > 128) {
    return 'Password cannot exceed 128 characters.';
  }
  return null;
}

export function validatePasswordStrength(password: string): string | null {
  if (!password) {
    return 'Password is required.';
  }
  if (password.trim().length === 0) {
    return 'Password cannot be only whitespace.';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (password.length > 128) {
    return 'Password cannot exceed 128 characters.';
  }
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return null;
}

export function validateFullName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return null; // Optional field
  if (trimmed.length < 2) {
    return 'Full name must be at least 2 characters long.';
  }
  if (trimmed.length > 100) {
    return 'Full name cannot exceed 100 characters.';
  }
  return null;
}

export function extractFieldErrors(err: unknown): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  if (!(err instanceof ApiError)) return fieldErrors;

  const details = err.details as
    | { error?: { details?: { issues?: Array<{ field?: string; message?: string }> } }; issues?: Array<{ field?: string; message?: string }> }
    | undefined;

  const issues = details?.error?.details?.issues || details?.issues;
  if (Array.isArray(issues)) {
    for (const issue of issues) {
      if (issue.field && issue.message && !fieldErrors[issue.field]) {
        const cleanField = issue.field.replace(/^body\./, '');
        fieldErrors[cleanField] = issue.message;
      }
    }
  }
  return fieldErrors;
}

