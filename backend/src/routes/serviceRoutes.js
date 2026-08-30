import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createService,
  getServices,
  getServiceById,
} from "../controllers/serviceController.js";

const router = express.Router();

router.post("/", protect, createService);
router.get("/:id", protect, getServiceById);
router.get("/", protect, getServices);

export default router;
