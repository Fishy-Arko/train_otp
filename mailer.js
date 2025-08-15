import nodemailer from "nodemailer";

export async function getTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;

  if (host && user && pass) {
    return nodemailer.createTransport({
      host, port, secure: false, auth: { user, pass }
    });
  }
  // Console fallback (dev)
  return {
    sendMail: async ({ to, subject, text }) => {
      console.log("==== DEV MAIL (console) ====");
      console.log("To:", to);
      console.log("Subject:", subject);
      console.log("Text:", text);
      console.log("============================");
      return true;
    }
  };
}

export function smtpFrom() {
  return process.env.SMTP_FROM || "Train Booking Demo <noreply@example.com>";
}
