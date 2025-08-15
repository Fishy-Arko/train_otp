import db from "./db.js";
import { randomUUID } from "crypto";

function seedTrains() {
  const count = db.prepare("SELECT COUNT(*) AS c FROM trains").get().c;
  if (count > 0) {
    console.log("Trains already seeded.");
    return;
  }
  const trains = [
    ["12301", "Rajdhani Express", "Kolkata", "New Delhi", "16:55", "10:00", 1500],
    ["12302", "Shatabdi Express", "New Delhi", "Bhopal", "06:00", "14:00", 900],
    ["13131", "Kolkata Intercity", "Kolkata", "Asansol", "07:30", "10:15", 300],
    ["15645", "Kamrup Express", "Howrah", "Guwahati", "18:00", "10:30", 1100],
    ["22823", "Duronto Express", "Bhubaneswar", "New Delhi", "08:15", "07:45", 1700]
  ];
  const stmt = db.prepare(`
    INSERT INTO trains (number, name, origin, destination, departure_time, arrival_time, base_fare)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const t of trains) stmt.run(...t);
  console.log("Seeded trains:", trains.length);
}

seedTrains();
