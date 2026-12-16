const assert = require("node:assert/strict");
const express = require("express");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

const authRoutes = require("./routes/auth");
const professionalRoutes = require("./routes/professionals");
const ambulanceRoutes = require("./routes/ambulances");
const bookingRoutes = require("./routes/bookings");
const Professional = require("./models/Professional");
const Ambulance = require("./models/Ambulance");

function nextDateForWeekday(targetWeekday) {
  const names = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const targetIndex = names.indexOf(targetWeekday);
  if (targetIndex === -1) {
    throw new Error("Invalid target weekday");
  }

  const date = new Date();
  date.setHours(0, 0, 0, 0);

  let add = (targetIndex - date.getDay() + 7) % 7;
  if (add === 0) {
    add = 7;
  }

  date.setDate(date.getDate() + add);
  return date.toISOString().slice(0, 10);
}

function buildApp() {
  const app = express();

  app.use(express.json());
  app.use("/api/auth", authRoutes);
  app.use("/api/professionals", professionalRoutes);
  app.use("/api/ambulances", ambulanceRoutes);
  app.use("/api/bookings", bookingRoutes);

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    res.status(status).json({ message: err.message || "Internal server error" });
  });

  return app;
}

async function main() {
  process.env.JWT_SECRET = "smoke-test-secret";

  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  await mongoose.connect(uri);

  const app = buildApp();

  const professional = await Professional.create({
    name: "Dr. Test One",
    type: "doctor",
    specialization: "Cardiology",
    location: "Kolkata",
    rating: 4.9,
    rate: 1000,
    image: "https://example.com/doc.jpg",
    availableDays: [
      "Sunday",
      "Monday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ],
    availableTimes: ["10:00 AM", "1:00 PM"],
  });

  const ambulance = await Ambulance.create({
    name: "ALS Test Ambulance",
    specialization: "ALS",
    eta: "10-15 min",
    baseFare: 900,
    perKm: 30,
    features: ["Ventilator"],
    image: "https://example.com/ambulance.jpg",
    location: "Kolkata",
    rating: 4.8,
  });

  const registerRes = await request(app)
    .post("/api/auth/register")
    .send({ name: "User One", email: "user1@test.com", password: "password123" });
  assert.equal(registerRes.status, 201, "register should return 201");

  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ email: "user1@test.com", password: "password123" });
  assert.equal(loginRes.status, 200, "login should return 200");
  assert.ok(loginRes.body.token, "login should return token");

  const token = loginRes.body.token;

  const profRes = await request(app)
    .get("/api/professionals")
    .query({ type: "doctor", q: "cardio" });
  assert.equal(profRes.status, 200, "professionals should return 200");
  assert.equal(profRes.body.length, 1, "professionals search should return one match");

  const ambRes = await request(app).get("/api/ambulances");
  assert.equal(ambRes.status, 200, "ambulances should return 200");
  assert.equal(ambRes.body.length, 1, "ambulances should return one seeded item");

  const validDate = nextDateForWeekday("Monday");

  const booking1 = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      kind: "appointment",
      professionalId: String(professional._id),
      patientName: "Patient One",
      date: validDate,
      time: "10:00 AM",
      paymentMethod: "UPI",
    });
  assert.equal(booking1.status, 201, "appointment booking should return 201");

  const duplicate = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      kind: "appointment",
      professionalId: String(professional._id),
      patientName: "Patient Two",
      date: validDate,
      time: "10:00 AM",
      paymentMethod: "Cash",
    });
  assert.equal(duplicate.status, 409, "duplicate appointment should return 409");

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const pastDate = yesterday.toISOString().slice(0, 10);

  const past = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      kind: "appointment",
      professionalId: String(professional._id),
      patientName: "Patient Three",
      date: pastDate,
      time: "1:00 PM",
      paymentMethod: "UPI",
    });
  assert.equal(past.status, 400, "past date should return 400");

  const unavailableDate = nextDateForWeekday("Tuesday");
  const unavailable = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      kind: "appointment",
      professionalId: String(professional._id),
      patientName: "Patient Four",
      date: unavailableDate,
      time: "1:00 PM",
      paymentMethod: "UPI",
    });
  assert.equal(unavailable.status, 400, "unavailable weekday should return 400");

  const missingToken = await request(app).get("/api/bookings");
  assert.equal(missingToken.status, 401, "missing token should return 401");

  const ambulanceBooking = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      kind: "ambulance",
      ambulanceId: String(ambulance._id),
      patientName: "Emergency Patient",
      date: validDate,
      time: "10:00 AM",
      paymentMethod: "Cash",
      contact: "9876543210",
      pickupAddress: "Test Street 1",
      distanceKm: 12,
    });
  assert.equal(ambulanceBooking.status, 201, "ambulance booking should return 201");

  const registerUser2 = await request(app)
    .post("/api/auth/register")
    .send({ name: "User Two", email: "user2@test.com", password: "password123" });
  assert.equal(registerUser2.status, 201, "second register should return 201");

  const loginUser2 = await request(app)
    .post("/api/auth/login")
    .send({ email: "user2@test.com", password: "password123" });
  assert.equal(loginUser2.status, 200, "second login should return 200");

  const token2 = loginUser2.body.token;

  const cancelOther = await request(app)
    .delete(`/api/bookings/${booking1.body._id}`)
    .set("Authorization", `Bearer ${token2}`);
  assert.equal(cancelOther.status, 404, "cancelling another user's booking should return 404");

  const ownBookings = await request(app)
    .get("/api/bookings")
    .set("Authorization", `Bearer ${token}`);
  assert.equal(ownBookings.status, 200, "get own bookings should return 200");
  assert.equal(ownBookings.body.length, 2, "user one should have two bookings");

  await mongoose.disconnect();
  await mongod.stop();

  console.log("Smoke tests passed");
}

main().catch(async (error) => {
  console.error("Smoke tests failed");
  console.error(error);

  try {
    await mongoose.disconnect();
  } catch (_err) {
    // Ignore cleanup errors.
  }

  process.exit(1);
});
