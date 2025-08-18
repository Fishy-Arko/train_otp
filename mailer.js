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
    sendMail: async ({ to, subject, text, html }) => {
      console.log("==== DEV MAIL (console) ====");
      console.log("To:", to);
      console.log("Subject:", subject);
      console.log("Text:", text);
      console.log("HTML:", html);
      console.log("============================");
      return true;
    }
  };
}

export function smtpFrom() {
  return process.env.SMTP_FROM || "Train Booking Demo <noreply@example.com>";
}

// ✅ New: Thank You email function
export async function sendThankYouEmail(to, booking) {
  const transporter = await getTransporter();

  const subject = `Your Train Booking Confirmation - ${booking.trainName}`;
  const text = `
Thank you for booking with Train Booking Demo!

Passenger: ${booking.name}
Train: ${booking.trainName} (${booking.number})
From: ${booking.origin} → To: ${booking.destination}
Date: ${booking.date}
Class: ${booking.class}
Seat No: ${booking.seat}

We appreciate your booking and wish you a pleasant journey!
  `;

  const html = `
    <h2>Thank you for booking with Train Booking Demo!</h2>
    <p><b>Passenger:</b> ${booking.name}</p>
    <p><b>Train:</b> ${booking.trainName} (${booking.number})</p>
    <p><b>Route:</b> ${booking.origin} → ${booking.destination}</p>
    <p><b>Date:</b> ${booking.date}</p>
    <p><b>Class:</b> ${booking.class}</p>
    <p><b>Seat No:</b> ${booking.seat}</p>
    <hr/>
    <p>We appreciate your booking and wish you a pleasant journey!</p>
  `;

  await transporter.sendMail({
    from: smtpFrom(),
    to,
    subject,
    text,
    html
  });
}
