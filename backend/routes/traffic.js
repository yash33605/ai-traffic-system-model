import express from "express";
const router = express.Router();

/* LIVE TRAFFIC */
router.get("/live", (req, res) => {
  res.json({
    vehicleCount: Math.floor(Math.random() * 150 + 30),
    congestion: ["Low", "Medium", "High"][Math.floor(Math.random() * 3)],
    signal: ["RED", "GREEN", "YELLOW"][Math.floor(Math.random() * 3)],
  });
});

/* AI ANALYSIS */
router.post("/analyze", (req, res) => {
  const vehicles = Math.floor(Math.random() * 150);

  let level = "Low";
  if (vehicles > 120) level = "High";
  else if (vehicles > 60) level = "Medium";

  res.json({
    predictedCongestion: level,
    suggestion:
      level === "High"
        ? "Increase green signal time"
        : "Normal signal timing",
  });
});

/* EMERGENCY */
router.post("/emergency", (req, res) => {
  res.json({
    status: "GREEN",
    message: "Emergency vehicle priority activated",
  });
});

/* HISTORY */
router.get("/history", (req, res) => {
  res.json([
    { time: "9 AM", traffic: 40 },
    { time: "12 PM", traffic: 90 },
    { time: "6 PM", traffic: 130 },
  ]);
});

/* AI INSIGHT */
router.get("/insight", (req, res) => {
  res.json({
    insight: "Traffic is high due to peak office hours.",
  });
});

export default router;
