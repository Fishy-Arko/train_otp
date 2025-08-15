import express from "express";
import db from "../db.js";

const router = express.Router();

router.get("/payment", (req, res) => {
  const { bookingId } = req.query;
  const booking = db.prepare(`
    SELECT b.*, t.number, t.name, t.origin, t.destination, t.departure_time, t.arrival_time
    FROM bookings b JOIN trains t ON b.train_id = t.id
    WHERE b.id = ?
  `).get(bookingId);
  if (!booking) return res.status(404).send("Booking not found");
  res.render("payment", { title: "Mock Payment", booking });
});

router.post("/payment/complete", (req, res) => {
  const { bookingId } = req.body;
  const booking = db.prepare("SELECT * FROM bookings WHERE id = ?").get(bookingId);
  if (!booking) return res.status(404).send("Booking not found");
  db.prepare("UPDATE bookings SET payment_status = 'PAID' WHERE id = ?").run(bookingId);
  res.redirect(`/confirmation?bookingId=${bookingId}`);
});

router.get("/confirmation", (req, res) => {
  const { bookingId } = req.query;
  const booking = db.prepare(`
    SELECT b.*, t.number, t.name, t.origin, t.destination, t.departure_time, t.arrival_time
    FROM bookings b JOIN trains t ON b.train_id = t.id
    WHERE b.id = ?
  `).get(bookingId);
  if (!booking) return res.status(404).send("Booking not found");
  res.render("confirmation", { title: "Booking Confirmed", booking });
});

export default router;
