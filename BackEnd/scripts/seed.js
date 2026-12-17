
import "dotenv/config";
import mongoose from "mongoose";

import User from "../src/models/user.model.js";
import Workspace from "../src/models/workspace.model.js";
import Service from "../src/models/service.model.js";
import Incident from "../src/models/incident.model.js";
import IncidentActivity from "../src/models/incidentActivity.model.js";

const DEMO_WORKSPACE = "PulseOps Seeded Demo Workspace";
const ADMIN_EMAIL = "pulseops.demo.admin@example.com";

const engineerProfiles = [
  ["Aarav Sharma", "pulseops.demo.engineer01@example.com"],
  ["Priya Reddy", "pulseops.demo.engineer02@example.com"],
  ["Rahul Mehta", "pulseops.demo.engineer03@example.com"],
  ["Ananya Iyer", "pulseops.demo.engineer04@example.com"],
  ["Karan Patel", "pulseops.demo.engineer05@example.com"],
  ["Neha Kapoor", "pulseops.demo.engineer06@example.com"],
  ["Arjun Nair", "pulseops.demo.engineer07@example.com"]
];

const serviceProfiles = [
  ["Payment API", "Handles payment processing and transactions.", "production"],
  ["Shopping Cart API", "Manages shopping cart operations.", "production"],
  ["Order Management API", "Handles customer orders and tracking.", "production"],
  ["Inventory Service", "Manages stock and inventory updates.", "production"],
  ["Authentication API", "Handles login and authentication.", "production"],
  ["Product Catalog API", "Manages product information.", "staging"],
  ["Notification Service", "Handles email and notification delivery.", "development"],
  ["Legacy Search API", "Older product search service.", "staging"]
];

const titles = [
  "Payment gateway timeout",
  "Cart quantity duplication",
  "Order creation failed",
  "Inventory synchronization error",
  "Authentication requests failing",
  "Product catalog unavailable",
  "Notification delivery delayed",
  "Search API response errors",
  "Unexpected server response",
  "Database connection instability",
  "High API response latency",
  "External service dependency failure"
];

const descriptions = [
  "Multiple requests failed during normal application usage.",
  "The service returned unexpected responses.",
  "Monitoring detected an increase in application errors.",
  "The issue requires investigation by the engineering team.",
  "A dependency failure affected normal service operations.",
  "Users reported inconsistent application behavior.",
  "Response times exceeded the expected threshold."
];

const severities = [
  "critical", "high", "high", "medium",
  "medium", "medium", "low"
];

const statuses = [
  "open", "open", "acknowledged",
  "investigating", "resolved", "resolved", "resolved"
];

const DAY = 24 * 60 * 60 * 1000;
const randomItem = array => array[Math.floor(Math.random() * array.length)];

const randomDate = (start, end) => {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  );
};

const main = async () => {
  let workspaceId = null;

  try {
    const password = process.env.SEED_DEMO_PASSWORD;

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from environment variables");
    }

    if (!password || password.length < 8) {
      throw new Error(
        "Set SEED_DEMO_PASSWORD to a password of at least 8 characters"
      );
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB...");

    // Prevent accidental duplicate seed data
    const allEmails = [
      ADMIN_EMAIL,
      ...engineerProfiles.map(profile => profile[1])
    ];

    const existingWorkspace = await Workspace.findOne({
      name: DEMO_WORKSPACE
    });

    const existingUser = await User.findOne({
      email: { $in: allEmails }
    });

    if (existingWorkspace || existingUser) {
      throw new Error(
        "Demo data already exists. No existing records were modified."
      );
    }

    const now = new Date();

    // 1. Create demo workspace
    const workspace = await Workspace.create({
      name: DEMO_WORKSPACE,
      createdAt: new Date(now.getTime() - 60 * DAY)
    });

    workspaceId = workspace._id;

    // 2. Create admin and engineers
    const profiles = [
      ["PulseOps Demo Admin", ADMIN_EMAIL, "admin"],
      ...engineerProfiles.map(([name, email]) => [name, email, "engineer"])
    ];

    const users = [];

    for (let i = 0; i < profiles.length; i++) {
      const [fullName, email, role] = profiles[i];

      const createdAt = new Date(
        now.getTime() - (55 - i * 4) * DAY
      );

      const user = await User.create({
        fullName,
        email,
        password,
        role,
        workspace: workspaceId,
        isActive: true,
        createdAt
      });

      users.push(user);
    }

    workspace.owner = users[0]._id;
    await workspace.save();

    // 3. Create eight services
    const serviceDocuments = serviceProfiles.map(
      ([name, description, environment], index) => ({
        name,
        description,
        environment,
        workspace: workspaceId,
        createdBy: users[(index % (users.length - 1)) + 1]._id,
        isActive: index !== 7,
        createdAt: randomDate(
          new Date(now.getTime() - 40 * DAY),
          now
        )
      })
    );

    const services = await Service.insertMany(serviceDocuments);

    // 4. Create one hundred varied incidents
    const incidentDocuments = [];

    for (let i = 0; i < 100; i++) {
      const createdAt = randomDate(
        new Date(now.getTime() - 30 * DAY),
        now
      );

      const status = randomItem(statuses);
      const severity = randomItem(severities);
      const service = randomItem(services);

      const assignedTo =
        Math.random() < 0.25
          ? null
          : randomItem(users.slice(1))._id;

      const createdBy =
        Math.random() < 0.15
          ? null
          : randomItem(users)._id;

      const resolvedAt =
        status === "resolved"
          ? randomDate(createdAt, now)
          : null;

      const updatedAt = randomDate(createdAt, now);

      incidentDocuments.push({
        title: randomItem(titles),
        description: randomItem(descriptions),
        severity,
        status,
        service: service._id,
        workspace: workspaceId,
        assignedTo,
        createdBy,
        resolvedAt,
        createdAt,
        updatedAt
      });
    }

    const incidents = await Incident.insertMany(incidentDocuments);

    // 5. Create realistic incident activity histories
    const activityDocuments = [];

    for (const incident of incidents) {
      const events = [
        {
          action: "created",
          performedBy: incident.createdBy,
          details: incident.createdBy
            ? "Incident created by a workspace member"
            : "Incident received from an external webhook",
          oldValue: null,
          newValue: "open"
        }
      ];

      if (incident.severity !== "medium") {
        events.push({
          action: "severity_changed",
          performedBy: randomItem(users)._id,
          details: "Incident severity updated",
          oldValue: "medium",
          newValue: incident.severity
        });
      }

      if (incident.assignedTo) {
        events.push({
          action: "assigned",
          performedBy: randomItem(users)._id,
          details: "Incident assigned to an engineer",
          oldValue: null,
          newValue: incident.assignedTo.toString()
        });
      }

      if (incident.status !== "open") {
        events.push({
          action: "status_changed",
          performedBy: randomItem(users)._id,
          details: "Incident status updated",
          oldValue: "open",
          newValue: incident.status
        });
      }

      if (Math.random() < 0.3) {
        events.push({
          action: "updated",
          performedBy: randomItem(users)._id,
          details: "Incident description updated",
          oldValue: "Initial report",
          newValue: "Additional investigation details added"
        });
      }

      const start = incident.createdAt.getTime();
      const duration = incident.updatedAt.getTime() - start;

      events.forEach((event, index) => {
        const timestamp = new Date(
          start + duration * index / Math.max(1, events.length - 1)
        );

        activityDocuments.push({
          incident: incident._id,
          workspace: workspaceId,
          performedBy: event.performedBy,
          action: event.action,
          details: event.details,
          oldValue: event.oldValue,
          newValue: event.newValue,
          createdAt: timestamp,
          updatedAt: timestamp
        });
      });
    }

    await IncidentActivity.insertMany(activityDocuments);

    console.log("\nDemo data created successfully!");
    console.log("--------------------------------");
    console.log("Workspace:", DEMO_WORKSPACE);
    console.log("Admin email:", ADMIN_EMAIL);
    console.log("Engineers:", engineerProfiles.length);
    console.log("Services:", services.length);
    console.log("Incidents:", incidents.length);
    console.log("Activities:", activityDocuments.length);
    console.log("--------------------------------");
    console.log("Use the SEED_DEMO_PASSWORD value to log in.");
    console.log("All seeded users share that development password.");

  } catch (error) {
    console.error("\nSeed failed:", error.message);

    // Clean up only the workspace created by this script
    if (workspaceId) {
      console.log("Cleaning up partially created demo data...");

      await Promise.allSettled([
        IncidentActivity.deleteMany({ workspace: workspaceId }),
        Incident.deleteMany({ workspace: workspaceId }),
        Service.deleteMany({ workspace: workspaceId }),
        User.deleteMany({ workspace: workspaceId }),
        Workspace.deleteOne({ _id: workspaceId })
      ]);

      console.log("Partial demo data cleanup attempted.");
    }

    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

main();
