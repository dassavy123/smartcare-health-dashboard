const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    kind: {
      type: String,
      enum: ["appointment", "ambulance"],
      required: true,
    },
    professional: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Professional",
      default: null,
    },
    ambulance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ambulance",
      default: null,
    },
    patientName: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    time: {
      type: String,
      required: true,
      trim: true,
    },
    fee: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["confirmed", "completed", "cancelled", "dispatched"],
      default: "confirmed",
    },
    contact: {
      type: String,
      trim: true,
      default: "",
    },
    pickupAddress: {
      type: String,
      trim: true,
      default: "",
    },
    distanceKm: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index(
  { professional: 1, date: 1, time: 1 },
  {
    unique: true,
    partialFilterExpression: {
      professional: { $type: "objectId" },
    },
  }
);

module.exports = mongoose.model("Booking", bookingSchema);
