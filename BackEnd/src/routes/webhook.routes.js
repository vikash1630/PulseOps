import express from "express";

import { ingestWebhookAlert } from "../controllers/webhook.controller.js";
import validate from "../middleware/validate.middleware.js";
import { webhookAlertSchema } from "../validators/webhook.validator.js";

const router = express.Router();

router.post(
  "/:serviceId",
  validate(webhookAlertSchema),
  ingestWebhookAlert
);

export default router;