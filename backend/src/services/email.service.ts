import nodemailer from 'nodemailer';
import { AppError } from '../common/errors/AppError.js';
import { config } from '../config/index.js';

interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

export interface SendOtpEmailResult {
  previewUrl?: string;
}

function isPlaceholder(val: string): boolean {
  return !val || (val.startsWith('<') && val.endsWith('>'));
}

function getSmtpConfig(): SmtpConfig {
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const rawPort = parseInt(process.env.SMTP_PORT || '587', 10);
  const port = Number.isFinite(rawPort) ? rawPort : 587;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const from = (
    process.env.SMTP_FROM ||
    (!isPlaceholder(user) ? `DrugTrek Support <${user}>` : 'DrugTrek Support <noreply@drugtrek.local>')
  ).trim();

  return { host, port, secure, user, pass, from };
}

let cachedEtherealAccount: Awaited<ReturnType<typeof nodemailer.createTestAccount>> | null = null;

export class EmailService {
  /**
   * Sends a branded 6-digit OTP email for password reset via configured SMTP server.
   * In non-production when SMTP_USER/SMTP_PASS are blank, automatically falls back to
   * a free Ethereal SMTP test inbox (smtp.ethereal.email) so the full OTP flow works immediately.
   */
  public async sendPasswordResetOtpEmail(
    toEmail: string,
    otp: string,
    recipientName?: string | null
  ): Promise<SendOtpEmailResult> {
    const smtp = getSmtpConfig();
    const hasConfiguredSmtp = !isPlaceholder(smtp.user) && !isPlaceholder(smtp.pass);

    if (!hasConfiguredSmtp && config.isProduction) {
      throw new AppError(
        'Email delivery is not configured. Please set SMTP_USER and SMTP_PASS in backend/.env.',
        503,
        'SMTP_NOT_CONFIGURED'
      );
    }

    const greetingName = recipientName?.trim() || 'there';

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #F4F7F5; padding: 32px 16px; color: #1E293B;">
        <div style="max-width: 520px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #DCE7E4; padding: 32px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);">
          <div style="display: inline-block; background-color: #E8F3F1; color: #167D78; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; padding: 6px 12px; border-radius: 9999px; margin-bottom: 16px;">
            DrugTrek Password Recovery
          </div>
          <h1 style="margin: 0 0 12px; font-size: 22px; font-weight: 800; color: #1E293B;">
            Your 6-Digit Verification Code
          </h1>
          <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #475569;">
            Hi ${greetingName}, use the one-time verification code below to reset your DrugTrek account password:
          </p>
          <div style="background-color: #F4F7F5; border: 1px dashed #167D78; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 20px;">
            <span style="font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #167D78; font-family: 'Courier New', monospace;">
              ${otp}
            </span>
          </div>
          <p style="margin: 0 0 12px; font-size: 14px; line-height: 1.5; color: #475569;">
            This code expires in <strong>10 minutes</strong>. For your security, please do not share this code with anyone.
          </p>
          <p style="margin: 0; font-size: 13px; color: #64748B;">
            If you did not request a password reset, you can safely ignore this email.
          </p>
        </div>
      </div>
    `;

    const text = `Hi ${greetingName},\n\nYour DrugTrek password reset OTP is: ${otp}\n\nThis code expires in 10 minutes. Do not share this code with anyone.\n`;

    if (hasConfiguredSmtp) {
      const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.secure,
        auth: {
          user: smtp.user,
          pass: smtp.pass
        }
      });

      try {
        await transporter.sendMail({
          from: smtp.from,
          to: toEmail,
          subject: 'DrugTrek Password Reset Verification Code (OTP)',
          text,
          html
        });
        return {};
      } catch (err: any) {
        console.error('[EmailService] Failed to send OTP email:', err?.message || err);
        throw new AppError(
          'Failed to send OTP email via SMTP. Please verify your SMTP configuration and try again.',
          502,
          'SMTP_DELIVERY_FAILED'
        );
      }
    }

    // Development fallback: Free Ethereal SMTP test account (smtp.ethereal.email)
    try {
      if (!cachedEtherealAccount) {
        cachedEtherealAccount = await nodemailer.createTestAccount();
      }

      const testTransporter = nodemailer.createTransport({
        host: cachedEtherealAccount.smtp.host,
        port: cachedEtherealAccount.smtp.port,
        secure: cachedEtherealAccount.smtp.secure,
        auth: {
          user: cachedEtherealAccount.user,
          pass: cachedEtherealAccount.pass
        }
      });

      const info = await testTransporter.sendMail({
        from: `DrugTrek Support <${cachedEtherealAccount.user}>`,
        to: toEmail,
        subject: 'DrugTrek Password Reset Verification Code (OTP)',
        text,
        html
      });

      const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
      console.log(`[EmailService] Dev OTP for ${toEmail}: ${otp}`);
      if (previewUrl) {
        console.log(`[EmailService] Ethereal Email Preview URL: ${previewUrl}`);
      }
      return { previewUrl };
    } catch (err: any) {
      console.warn('[EmailService] Ethereal SMTP unavailable, logging OTP to dev console:', err?.message || err);
      console.log(`[EmailService] Dev OTP for ${toEmail}: ${otp}`);
      return {};
    }
  }
}

export const emailService = new EmailService();
