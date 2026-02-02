const cron = require("node-cron");
const fs = require("fs");
const csv = require("csv-parser");
const Violation = require("../models/Violation");

let rowIndex = 0; // keeps track of ingestion progress

function ingestTrafficData() {
  const rows = [];

  fs.createReadStream("data/traffic_data.csv")
    .pipe(csv())
    .on("data", (row) => rows.push(row))
    .on("end", async () => {
      if (rowIndex < rows.length) {
        const row = rows[rowIndex];

        await Violation.create({
          location: row.location,
          violationType: row.violationType,
          severity: Number(row.severity),
          timestamp: new Date(row.timestamp),
        });

        console.log("Inserted:", row.location);
        rowIndex++;
      }
    });
}

// Run every 5 minutes
cron.schedule("*/5 * * * *", ingestTrafficData);

module.exports = ingestTrafficData;
