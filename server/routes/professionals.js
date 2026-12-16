const express = require("express");
const Professional = require("../models/Professional");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const { type, q } = req.query;
    const filter = {};

    if (type) {
      filter.type = type;
    }

    if (q) {
      const rx = new RegExp(q, "i");
      filter.$or = [
        { name: rx },
        { specialization: rx },
        { location: rx },
      ];
    }

    const professionals = await Professional.find(filter)
      .sort({ rating: -1, name: 1 })
      .lean();

    return res.json(professionals);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
