const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const authRoutes = require("./routes/auth");
const professionalRoutes = require("./routes/professionals");
const ambulanceRoutes = require("./routes/ambulances");
const bookingRoutes = require("./routes/bookings");

const app = express();

const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  throw new Error("Missing MONGO_URI in environment");
}

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/professionals", professionalRoutes);
app.use("/api/ambulances", ambulanceRoutes);
app.use("/api/bookings", bookingRoutes);

const clientDir = path.resolve(__dirname, "..", "client");
app.use(express.static(clientDir));

app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(clientDir, "index.html"));
});

app.use((err, _req, res, _next) => {
  console.error(err);

  const status = err.status || 500;
  const message = err.message || "Internal server error";

  res.status(status).json({ message });
});

async function start() {
  await mongoose.connect(MONGO_URI);
  app.listen(PORT, () => {
    console.log(`SmartCare server running on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
