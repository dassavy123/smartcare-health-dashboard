const express = require("express");
const Booking = require("../models/Booking");
const Professional = require("../models/Professional");
const Ambulance = require("../models/Ambulance");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

const PHONE_RE = /^\d{10}$/;

function parseYmdToDate(ymd) {
  const date = new Date(`${ymd}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date;
}

function weekdayName(date) {
  return date.toLocaleDateString("en-US", { weekday: "long" });
}

function isPastDate(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

function ambulanceFare(ambulance, distanceKm) {
  const km = Math.max(1, Number(distanceKm) || 0);
  return ambulance.baseFare + ambulance.perKm * km;
}

router.use(requireAuth);

router.post("/", async (req, res, next) => {
  try {
    const {
      kind,
      professionalId,
      ambulanceId,
      patientName,
      date,
      time,
      paymentMethod,
      contact,
      pickupAddress,
      distanceKm,
    } = req.body;

    if (!kind || !patientName || !date || !time || !paymentMethod) {
      return res.status(400).json({
        message: "kind, patientName, date, time, and paymentMethod are required",
      });
    }

    const parsedDate = parseYmdToDate(date);
    if (!parsedDate) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    if (isPastDate(parsedDate)) {
      return res.status(400).json({ message: "Date cannot be in the past" });
    }

    if (kind === "appointment") {
      if (!professionalId) {
        return res.status(400).json({ message: "professionalId is required" });
      }

      const professional = await Professional.findById(professionalId).lean();

      if (!professional) {
        return res.status(404).json({ message: "Professional not found" });
      }

      const weekday = weekdayName(parsedDate);
      if (!professional.availableDays.includes(weekday)) {
        return res.status(400).json({
          message: `Professional is unavailable on ${weekday}`,
        });
      }

      if (!professional.availableTimes.includes(time)) {
        return res.status(400).json({
          message: "Selected time is unavailable",
        });
      }

      const booking = await Booking.create({
        user: req.user.id,
        kind,
        professional: professional._id,
        patientName: patientName.trim(),
        date,
        time,
        fee: professional.rate,
        paymentMethod: paymentMethod.trim(),
        status: "confirmed",
      });

      return res.status(201).json(booking);
    }

    if (kind === "ambulance") {
      if (!ambulanceId) {
        return res.status(400).json({ message: "ambulanceId is required" });
      }

      if (!PHONE_RE.test(String(contact || "").trim())) {
        return res.status(400).json({
          message: "Contact number must be exactly 10 digits",
        });
      }

      if (!pickupAddress || !String(pickupAddress).trim()) {
        return res.status(400).json({
          message: "pickupAddress is required",
        });
      }

      const km = Number(distanceKm);
      if (!Number.isFinite(km) || km <= 0) {
        return res.status(400).json({
          message: "distanceKm must be greater than 0",
        });
      }

      const ambulance = await Ambulance.findById(ambulanceId).lean();

      if (!ambulance) {
        return res.status(404).json({ message: "Ambulance not found" });
      }

      const booking = await Booking.create({
        user: req.user.id,
        kind,
        ambulance: ambulance._id,
        patientName: patientName.trim(),
        date,
        time,
        fee: ambulanceFare(ambulance, km),
        paymentMethod: paymentMethod.trim(),
        status: "dispatched",
        contact: String(contact).trim(),
        pickupAddress: String(pickupAddress).trim(),
        distanceKm: km,
      });

      return res.status(201).json(booking);
    }

    return res.status(400).json({
      message: "kind must be either appointment or ambulance",
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({
        message: "This professional is already booked for the selected date and time",
      });
    }

    return next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate("professional", "name type specialization location rate")
      .populate("ambulance", "name eta specialization baseFare perKm")
      .sort({ createdAt: -1 })
      .lean();

    return res.json(bookings);
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    await booking.deleteOne();

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
