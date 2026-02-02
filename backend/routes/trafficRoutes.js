const express = require("express");
const router = express.Router();
const Violation = require("../models/Violation");

router.get("/live-violations", async (req, res) => {
  const data = await Violation.find().sort({ timestamp: -1 }).limit(100);
  res.json(data);
});

module.exports = router;
