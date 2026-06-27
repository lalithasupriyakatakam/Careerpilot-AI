import nodemailer from "nodemailer";
import { env } from "../config/env";
import { logger } from "../config/logger";

const transporter = nodemailer.createTransport({
  host: env.smtp.host,
  port: env.smtp.port,
  secure: env.smtp.port === 465,
  auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
});

async function send(to: string, subject: string, html: string) {
  if (!env.smtp.host || !env.smtp.user) {
    logger.warn("SMTP not configured — logging email instead of sending", { to, subject });
    logger.debug(html);
    return;
  }
  await transporter.sendMail({ from: env.smtp.from, to, subject, html });
}

export async function sendVerificationEmail(to: string, token: string) {
  const link = `${env.clientUrl}/verify-email?token=${token}`;
  await send(
    to,
    "Verify your CareerPilot AI account",
    `<p>Welcome to CareerPilot AI! Confirm your email to activate your account.</p>
     <p><a href="${link}">Verify my email</a></p>
     <p>This link expires in 24 hours.</p>`
  );
}

export async function sendPasswordResetEmail(to: string, token: string) {
  const link = `${env.clientUrl}/reset-password?token=${token}`;
  await send(
    to,
    "Reset your CareerPilot AI password",
    `<p>We received a request to reset your password.</p>
     <p><a href="${link}">Reset my password</a></p>
     <p>If you didn't request this, you can safely ignore this email. This link expires in 1 hour.</p>`
  );
}
