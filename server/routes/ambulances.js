const express = require("express");
const Ambulance = require("../models/Ambulance");

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const ambulances = await Ambulance.find({})
      .sort({ rating: -1, name: 1 })
      .lean();

    return res.json(ambulances);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
