import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
  getServiceByCategory,
} from "../controllers/serviceController.js";

const router = express.Router();

router.post("/", protect, createService);
router.get("/", protect, getServices);
router.get("/category", protect, getServiceByCategory);
router.get("/:id", protect, getServiceById);
router.patch("/:id", protect, updateService);
router.delete("/:id", protect, deleteService);

export default router;
