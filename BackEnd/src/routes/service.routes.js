import express from "express";
import {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
  generateServiceWebhook
} from "../controllers/service.controller.js";
import authenticate from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import authorizeAdmin from "../middleware/authorizeAdmin.middleware.js";
import { createServiceSchema, updateServiceSchema } from "../validators/service.validator.js";

const router = express.Router();

router.post("/", authenticate, validate(createServiceSchema), createService);
router.get("/", authenticate, getServices);
router.get("/:id", authenticate, getServiceById);
router.patch("/:id", authenticate, validate(updateServiceSchema), updateService);
router.delete("/:id", authenticate, deleteService);

router.use(authenticate)
router.post(
  "/:id/webhook-secret",
  authorizeAdmin,
  generateServiceWebhook
);
export default router;