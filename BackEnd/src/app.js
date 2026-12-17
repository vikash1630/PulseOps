import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

// Routes
import authRoutes from "./routes/auth.routes.js";
import serviceRoutes from "./routes/service.routes.js";
import incidentRoutes from "./routes/incident.routes.js";
import webhookRoutes from "./routes/webhook.routes.js";
import workspaceRoutes from "./routes/workspace.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

import healthRoutes from "./routes/health.routes.js";
import {
    notFound,
    errorHandler
} from "./middleware/error.middleware.js";

const app = express();

// Security headers
app.use(helmet());

// Allow frontend communication
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

// Parse incoming requests
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// Parse cookies
app.use(cookieParser());

// API rate limiting
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false
});

app.use("/api", apiLimiter);

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/workspace", workspaceRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Handle invalid routes and errors
app.use(notFound);
app.use(errorHandler);

export default app;