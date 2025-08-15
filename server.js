import express from "express";
import session from "express-session";
import SQLiteStoreFactory from "connect-sqlite3";
import path from "path";
import helmet from "helmet";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import bookingRoutes from "./routes/booking.js";
import paymentRoutes from "./routes/payment.js";
import ticketRoutes from "./routes/ticket.js";

dotenv.config();

const app = express();
const SQLiteStore = SQLiteStoreFactory(session);

app.use(helmet({
  contentSecurityPolicy: false
}));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(process.cwd(), "public")));

app.set("view engine", "ejs");
app.set("views", path.join(process.cwd(), "views"));

app.use(session({
  store: new SQLiteStore({ db: "sessions.sqlite3", dir: process.cwd() }),
  secret: process.env.SESSION_SECRET || "dev-secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: false // set true behind HTTPS reverse proxy
  }
}));

app.get("/", (req, res) => {
  if (req.session?.user?.email) return res.redirect("/dashboard");
  res.redirect("/login");
});

app.use(authRoutes);
app.use(bookingRoutes);
app.use(paymentRoutes);
app.use(ticketRoutes);

// 404
app.use((req, res) => res.status(404).render("404", { title: "Not Found" }));

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
