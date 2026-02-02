const express = require("express");
const router = express.Router();
const fs = require("fs");
const csv = require("csv-parser");

// In-memory storage for demo
let violations = [];
let isLoaded = false;

// Load CSV data on first request
function loadCSVData() {
  if (isLoaded) return Promise.resolve(violations);
  
  return new Promise((resolve, reject) => {
    const results = [];
    
    fs.createReadStream("data/traffic_data.csv")
      .pipe(csv())
      .on("data", (row) => {
        results.push({
          id: Math.random().toString(36).substr(2, 9),
          location: {
            address: row.location,
            city: row.city,
            state: row.state,
            latitude: parseFloat(row.latitude),
            longitude: parseFloat(row.longitude)
          },
          violationType: row.violationType,
          severity: parseInt(row.severity),
          timestamp: new Date(row.timestamp),
          vehicleType: row.vehicleType,
          weather: row.weather,
          roadCondition: row.roadCondition,
          createdAt: new Date()
        });
      })
      .on("end", () => {
        violations = results;
        isLoaded = true;
        console.log(`✅ Loaded ${violations.length} traffic violations from CSV`);
        resolve(violations);
      })
      .on("error", (error) => {
        console.error("❌ Error reading CSV:", error);
        reject(error);
      });
  });
}

// Get live violations
router.get("/live-violations", async (req, res) => {
  try {
    const data = await loadCSVData();
    const limit = parseInt(req.query.limit) || 100;
    const sorted = data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json(sorted.slice(0, limit));
  } catch (error) {
    console.error("❌ Error fetching violations:", error);
    res.status(500).json({ error: "Failed to fetch violations" });
  }
});

// Get violations by city
router.get("/violations-by-city/:city", async (req, res) => {
  try {
    const data = await loadCSVData();
    const city = req.params.city.toLowerCase();
    const cityViolations = data.filter(v => 
      v.location.city.toLowerCase().includes(city)
    );
    res.json(cityViolations);
  } catch (error) {
    console.error("❌ Error fetching city violations:", error);
    res.status(500).json({ error: "Failed to fetch city violations" });
  }
});

// Search violations
router.get("/search", async (req, res) => {
  try {
    const data = await loadCSVData();
    const query = req.query.q?.toLowerCase() || "";
    
    if (!query) {
      return res.json([]);
    }
    
    const results = data.filter(v => 
      v.location.address.toLowerCase().includes(query) ||
      v.location.city.toLowerCase().includes(query) ||
      v.violationType.toLowerCase().includes(query)
    );
    
    res.json(results);
  } catch (error) {
    console.error("❌ Error searching violations:", error);
    res.status(500).json({ error: "Failed to search violations" });
  }
});

// Get statistics
router.get("/stats", async (req, res) => {
  try {
    const data = await loadCSVData();
    
    const stats = {
      totalViolations: data.length,
      cities: [...new Set(data.map(v => v.location.city))],
      violationTypes: [...new Set(data.map(v => v.violationType))],
      averageSeverity: data.reduce((sum, v) => sum + v.severity, 0) / data.length,
      recentViolations: data.filter(v => {
        const violationDate = new Date(v.timestamp);
        const now = new Date();
        const diffHours = (now - violationDate) / (1000 * 60 * 60);
        return diffHours <= 24;
      }).length
    };
    
    res.json(stats);
  } catch (error) {
    console.error("❌ Error fetching stats:", error);
    res.status(500).json({ error: "Failed to fetch statistics" });
  }
});

module.exports = router;
