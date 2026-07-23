const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: process.env.SMTP_USER
    ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    : undefined,
});

async function sendMail({ to, subject, html }) {
  // In development, if SMTP isn't configured, just log instead of throwing -
  // this keeps the app usable out of the box with the sample data.
  if (!process.env.SMTP_USER && process.env.NODE_ENV !== 'production') {
    console.log(`[email:dev-mode] To: ${to} | Subject: ${subject}\n${html}`);
    return;
  }
  await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });
}

function verificationEmail(username, link) {
  return `
    <div style="font-family:sans-serif;background:#0A0B14;color:#F1F2F8;padding:24px">
      <h2 style="color:#9B5CFF">Welcome to DAForGames, ${username}!</h2>
      <p>Confirm your email address to activate your account.</p>
      <a href="${link}" style="background:linear-gradient(90deg,#4F7CFF,#9B5CFF);
        color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">
        Verify Email
      </a>
      <p style="color:#8B8FA8;font-size:12px;margin-top:16px">Link expires in 24 hours.</p>
    </div>`;
}

function resetPasswordEmail(username, link) {
  return `
    <div style="font-family:sans-serif;background:#0A0B14;color:#F1F2F8;padding:24px">
      <h2 style="color:#4F7CFF">Reset your password</h2>
      <p>Hi ${username}, click below to set a new password. If you didn't request this, ignore this email.</p>
      <a href="${link}" style="background:linear-gradient(90deg,#4F7CFF,#9B5CFF);
        color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">
        Reset Password
      </a>
      <p style="color:#8B8FA8;font-size:12px;margin-top:16px">Link expires in 1 hour.</p>
    </div>`;
}

module.exports = { sendMail, verificationEmail, resetPasswordEmail };
