import express from "express";
import {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  assignIncident,
  getIncidentActivities
} from "../controllers/incident.controller.js";

import authenticate from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import {
  createIncidentSchema,
  updateIncidentSchema,
  assignIncidentSchema
} from "../validators/incident.validator.js";

const router = express.Router();

router.use(authenticate);

router.post("/", validate(createIncidentSchema), createIncident);
router.get("/", getIncidents);
router.get("/:id", getIncidentById);
router.patch("/:id", validate(updateIncidentSchema), updateIncident);
router.patch(
  "/:id/assign",
  validate(assignIncidentSchema),
  assignIncident
);
router.get("/:id/activities", getIncidentActivities);

export default router;