import nodemailer from "nodemailer";

const isEmailConfigured = () =>
  !!process.env.EMAIL_USER && !!process.env.EMAIL_PASS;

// Create reusable transporter — only if credentials are present
const createTransporter = () => {
  if (!isEmailConfigured()) return null;
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // TLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

/**
 * Send OTP email to the user.
 * In development (no email credentials), the OTP is printed to the console.
 * @param {string} to  - Recipient email address
 * @param {string} otp - Plain 6-digit OTP (not hashed)
 */
export const sendOTPEmail = async (to, otp) => {
  // ── Development fallback: log to console when email is not configured ──────
  if (!isEmailConfigured()) {
    console.log("\n╔═══════════════════════════════════════╗");
    console.log("║         EMAIL NOT CONFIGURED          ║");
    console.log("╠═══════════════════════════════════════╣");
    console.log(`║  To   : ${to.padEnd(30)} ║`);
    console.log(`║  OTP  : ${otp.padEnd(30)} ║`);
    console.log("╠═══════════════════════════════════════╣");
    console.log("║  Add EMAIL_USER and EMAIL_PASS to     ║");
    console.log("║  your .env to enable real emails.     ║");
    console.log("╚═══════════════════════════════════════╝\n");
    return; // Don't throw — allow the flow to continue in dev
  }

  // ── Production: send real email ───────────────────────────────────────────
  const transporter = createTransporter();

  const mailOptions = {
    from:
      process.env.EMAIL_FROM ||
      `"GM University" <${process.env.EMAIL_USER}>`,
    to,
    subject: "GM University – Password Reset OTP",
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #0d1117; margin: 0; padding: 0; }
          .container { max-width: 520px; margin: 40px auto; background: #161b22; border-radius: 16px; overflow: hidden; border: 1px solid rgba(255,255,255,0.08); }
          .header { background: linear-gradient(135deg, #1a2340 0%, #0c1d2e 100%); padding: 32px 40px; text-align: center; }
          .header-title { color: #d8a341; font-size: 22px; font-weight: 700; letter-spacing: 0.05em; margin: 0; }
          .header-sub { color: #94a3b8; font-size: 13px; margin-top: 6px; }
          .body { padding: 36px 40px; }
          .greeting { color: #e2e8f0; font-size: 15px; margin-bottom: 20px; }
          .otp-label { color: #94a3b8; font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 12px; }
          .otp-box { background: #0d1117; border: 2px solid #d8a341; border-radius: 12px; text-align: center; padding: 20px; margin-bottom: 24px; }
          .otp-code { font-size: 42px; font-weight: 800; color: #d8a341; letter-spacing: 0.2em; }
          .expiry { background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.2); border-radius: 8px; padding: 12px 16px; color: #fca5a5; font-size: 13px; margin-bottom: 20px; }
          .warning { color: #64748b; font-size: 12px; line-height: 1.6; }
          .footer { background: #0d1117; padding: 20px 40px; text-align: center; border-top: 1px solid rgba(255,255,255,0.05); }
          .footer p { color: #475569; font-size: 12px; margin: 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <p class="header-title">🎓 GM UNIVERSITY</p>
            <p class="header-sub">Password Reset Request</p>
          </div>
          <div class="body">
            <p class="greeting">You requested a password reset for your GM University account.</p>
            <p class="otp-label">Your One-Time Password (OTP)</p>
            <div class="otp-box">
              <div class="otp-code">${otp}</div>
            </div>
            <div class="expiry">
              ⏱ This OTP expires in <strong>10 minutes</strong> and can only be used once.
            </div>
            <p class="warning">
              If you did not request a password reset, please ignore this email. Your account remains secure.
              Never share this OTP with anyone.
            </p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} GM University Portal. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};
