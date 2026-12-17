import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import { getDashboardMetrics } from "../controllers/dashboard.controller.js";


const router = express.Router();

router.use(authenticate);

router.get("/metrics", getDashboardMetrics);

export default router;