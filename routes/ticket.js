import express from "express";
import db from "../db.js";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";

const router = express.Router();

router.get("/ticket/:id.pdf", async (req, res) => {
  const id = req.params.id;
  const booking = db.prepare(`
    SELECT b.*, t.number, t.name, t.origin, t.destination, t.departure_time, t.arrival_time
    FROM bookings b JOIN trains t ON b.train_id = t.id
    WHERE b.id = ?
  `).get(id);
  if (!booking) return res.status(404).send("Ticket not found");
  if (booking.payment_status !== "PAID") return res.status(403).send("Payment pending");

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename=ticket-${id}.pdf`);

  const doc = new PDFDocument({ margin: 40 });
  doc.pipe(res);

  doc.fontSize(22).text("Train Ticket", { align: "center" });
  doc.moveDown();
  doc.fontSize(12).text(`PNR: ${booking.id}`);
  doc.text(`Passenger: ${booking.passenger_name}`);
  doc.text(`Email: ${booking.email}`);
  doc.text(`Train: ${booking.number} - ${booking.name}`);
  doc.text(`From: ${booking.origin}  To: ${booking.destination}`);
  doc.text(`Departure: ${booking.departure_time}  Arrival: ${booking.arrival_time}`);
  doc.text(`Travel Date: ${booking.travel_date}`);
  doc.text(`Class: ${booking.seat_class}  Seat No: ${booking.seat_no}`);
  doc.text(`Status: ${booking.payment_status}`);
  doc.moveDown();

  // QR code with booking URL
  const url = `${req.protocol}://${req.get("host")}/confirmation?bookingId=${booking.id}`;
  const pngBuffer = await QRCode.toBuffer(url, { margin: 1, width: 150 });
  doc.image(pngBuffer, { fit: [150,150], align: "left" });
  doc.end();
});

export default router;
