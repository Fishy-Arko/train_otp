import express from "express";
import db from "../db.js";
import { generateOTP, addMinutes } from "../utils.js";
import { getTransporter, smtpFrom } from "../mailer.js";

const router = express.Router();

router.get("/login", (req, res) => {
  res.render("login", { title: "Login" });
});

router.post("/send-otp", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).send("Email required");

  const code = generateOTP();
  const expires = Math.floor(addMinutes(new Date(), 5).getTime() / 1000);
  db.prepare("INSERT INTO otps (email, code, expires_at) VALUES (?, ?, ?)").run(email, code, expires);

  const transporter = await getTransporter();
  await transporter.sendMail({
    from: smtpFrom(),
    to: email,
    subject: "Your OTP for Train Booking",
    text: `Your OTP is ${code}. It expires in 5 minutes.`
  });

  res.render("verify", { email, message: "OTP sent to your email. Please check." });
});

router.post("/verify-otp", (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).send("Missing fields");

  const row = db.prepare("SELECT * FROM otps WHERE email = ? ORDER BY created_at DESC LIMIT 1").get(email);
  if (!row) return res.render("verify", { email, message: "No OTP requested. Please request again." });

  const now = Math.floor(Date.now() / 1000);
  if (now > row.expires_at) {
    return res.render("verify", { email, message: "OTP expired. Please request a new one." });
  }

  if (row.code !== code) {
    db.prepare("UPDATE otps SET attempts = attempts + 1 WHERE email = ? AND code = ?").run(email, row.code);
    return res.render("verify", { email, message: "Incorrect OTP. Try again." });
  }

  // Create user if not exists
  db.prepare("INSERT OR IGNORE INTO users (email) VALUES (?)").run(email);

  req.session.user = { email };
  res.redirect("/dashboard");
});

router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

export default router;
