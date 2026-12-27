import nodemailer from "nodemailer";
import { AppError } from "../middleware/errorHandler.js";

let transporter = null;

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isMailerConfigured() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  return Boolean(
    process.env.SMTP_HOST &&
      user &&
      pass &&
      user !== "replace_me" &&
      pass !== "replace_me"
  );
}

function getTransporter() {
  if (!isMailerConfigured()) {
    throw new AppError("Email service is not configured", 503);
  }

  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 465;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  return transporter;
}

function getSenderAddress() {
  return process.env.SMTP_FROM || process.env.SMTP_USER;
}

/**
 * Send a contact form notification to the portfolio owner.
 */
export async function sendContactEmail({ name, email, subject, message }) {
  const mailer = getTransporter();
  const from = getSenderAddress();
  const recipient = process.env.SMTP_USER || from;

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");

  const info = await mailer.sendMail({
    from: `"MH Portfolio" <${from}>`,
    to: recipient,
    replyTo: email,
    subject: `[MH Portfolio Contact] ${subject}`,
    text: `New contact message from ${name} (${email})\n\nSubject: ${subject}\n\n${message}`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; color: #0f172a; line-height: 1.6;">
        <h2 style="margin: 0 0 12px;">New Portfolio Contact Message</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Subject:</strong> ${safeSubject}</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
        <p>${safeMessage}</p>
      </div>
    `,
  });

  return { messageId: info.messageId };
}

export default {
  isMailerConfigured,
  sendContactEmail,
};
