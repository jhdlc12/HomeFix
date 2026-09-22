import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import refreshTokenRoutes from "./routes/refreshTokenRoutes.js";

import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const PORT = env.PORT;

app.use(helmet());

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  }),
);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  message: {
    message: "Too many authentication attempts. Please try again later.",
  },
});

app.use(express.json());

app.use(cookieParser());

app.get("/api/health", (req, res) => {
  console.log("Health check endpoint hit");
  res.json({
    status: "ok",
  });
});

app.use("/api/auth/", authLimiter, authRoutes);
app.use("/api/auth", refreshTokenRoutes);
app.use("/api/users", userRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);

app.use(errorHandler);

await connectDatabase();

app.listen(PORT, "0.0.0.0", () => {
  console.log(`HomeFix API running on port ${PORT}`);
});
