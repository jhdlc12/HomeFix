import express from "express";
import { connectDatabase } from "./config/database.js";

const app = express();

const PORT = 5000;

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
  });
});

await connectDatabase();

app.listen(PORT, () => {
  console.log(`HomeFix API running on port ${PORT}`);
});
