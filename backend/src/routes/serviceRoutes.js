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
  getMyServices,
} from "../controllers/serviceController.js";
import { getServiceReviews } from "../controllers/reviewController.js";

const router = express.Router();

router.post("/", protect, validate(createServiceSchema), createService);
router.get(
  "/",

  validate(getServicesQuerySchema, "query"),
  getServices,
);

router.get(
  "/my",
  protect,
  validate(getServicesQuerySchema, "query"),
  getMyServices,
);

router.get("/:id", getServiceById);
router.get("/:id/reviews", getServiceReviews);
router.patch("/:id", protect, validate(updateServiceSchema), updateService);
router.delete("/:id", protect, deleteService);

export default router;
