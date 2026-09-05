import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import {
  createServiceSchema,
  updateServiceSchema,
  getServicesQuerySchema,
} from "../validations/serviceValidations.js";
import {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
  getServiceByCategory,
} from "../controllers/serviceController.js";
import { getServiceReviews } from "../controllers/reviewController.js";

const router = express.Router();

router.post("/", validate(createServiceSchema), protect, createService);
router.get(
  "/",
  protect,
  validate(getServicesQuerySchema, "query"),
  getServices,
);
router.get("/category", protect, getServiceByCategory);
router.get("/:id", protect, getServiceById);
router.get("/:id/reviews", protect, getServiceReviews);
router.patch("/:id", protect, validate(updateServiceSchema), updateService);
router.delete("/:id", protect, deleteService);

export default router;
