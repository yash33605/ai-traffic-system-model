import express from "express";
import cors from "cors";
import trafficRoutes from "./routes/traffic.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/traffic", trafficRoutes);

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});
