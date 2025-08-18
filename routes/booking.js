import express from "express";
import db from "../db.js";
import { ensureAuth } from "../utils.js";
import { randomUUID } from "crypto";
import { sendThankYouEmail } from "../mailer.js";  // ✅ import mailer

const router = express.Router();

router.get("/dashboard", ensureAuth, (req, res) => {
  res.render("dashboard", { title: "Dashboard", email: req.session.user.email });
});

router.get("/search", ensureAuth, (req, res) => {
  res.render("search", { title: "Search Trains", results: null, query: {} });
});

router.get("/search/results", ensureAuth, (req, res) => {
  const { origin, destination, date } = req.query;
  const stmt = db.prepare("SELECT * FROM trains WHERE origin LIKE ? AND destination LIKE ?");
  const results = stmt.all(`%${origin || ""}%`, `%${destination || ""}%`);
  res.render("search", { title: "Search Results", results, query: { origin, destination, date } });
});

router.get("/book/:trainId", ensureAuth, (req, res) => {
  const train = db.prepare("SELECT * FROM trains WHERE id = ?").get(req.params.trainId);
  if (!train) return res.status(404).send("Train not found");
  res.render("book", { title: "Book Train", train });
});

router.post("/book/:trainId", ensureAuth, (req, res) => {
  const train = db.prepare("SELECT * FROM trains WHERE id = ?").get(req.params.trainId);
  if (!train) return res.status(404).send("Train not found");

  const { travel_date, passenger_name, seat_class } = req.body;
  const id = randomUUID();
  const seat_no = seat_class.slice(0,1).toUpperCase() + Math.floor(Math.random() * 70 + 1);

  db.prepare(`INSERT INTO bookings 
    (id, email, train_id, travel_date, passenger_name, seat_class, seat_no, payment_status) 
    VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING')`)
    .run(id, req.session.user.email, train.id, travel_date, passenger_name, seat_class, seat_no);

  // ✅ Send Thank You Email
  sendThankYouEmail(req.session.user.email, {
    name: passenger_name,
    trainName: train.name,
    number: train.number,
    origin: train.origin,
    destination: train.destination,
    date: travel_date,
    class: seat_class,
    seat: seat_no
  }).catch(err => console.error("Email send failed:", err));

  res.redirect(`/payment?bookingId=${id}`);
});

router.get("/my-bookings", ensureAuth, (req, res) => {
  const rows = db.prepare(`
    SELECT b.*, t.number, t.name, t.origin, t.destination, t.departure_time, t.arrival_time
    FROM bookings b JOIN trains t ON b.train_id = t.id
    WHERE b.email = ? ORDER BY b.created_at DESC
  `).all(req.session.user.email);
  res.render("my-bookings", { title: "My Bookings", bookings: rows });
});

export default router;
