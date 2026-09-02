import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  createServiceSchema,
  updateServiceSchema,
} from "../validations/serviceValidations.js";
import {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
  getServiceByCategory,
} from "../controllers/serviceController.js";

const router = express.Router();

router.post("/", validate(createServiceSchema), protect, createService);
router.get("/", protect, getServices);
router.get("/category", protect, getServiceByCategory);
router.get("/:id", protect, getServiceById);
router.patch("/:id", protect, validate(updateServiceSchema), updateService);
router.delete("/:id", protect, deleteService);

export default router;
