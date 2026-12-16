import mongoose from "mongoose";
import crypto from "crypto";

import Service from "../models/service.model.js";
import Incident from "../models/incident.model.js";

import { hashWebhookSecret } from "../utils/webhookSecret.js";
import logIncidentActivity from "../utils/incidentActivity.js";


export const ingestWebhookAlert = async (req, res, next) => {
  try {
    const { serviceId } = req.params;
    const secret = req.get("x-webhook-secret");

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({ message: "Invalid service ID" });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isActive: true
    }).select("+webhookSecretHash");

    if (!service || !service.webhookSecretHash) {
      return res.status(401).json({
        message: "Invalid webhook credentials"
      });
    }

    if (!secret) {
      return res.status(401).json({
        message: "Webhook secret is required"
      });
    }

    const providedHash = hashWebhookSecret(secret);
    const storedHash = service.webhookSecretHash;

    const providedBuffer = Buffer.from(providedHash, "hex");
    const storedBuffer = Buffer.from(storedHash, "hex");

    if (
      !/^[a-f0-9]{64}$/i.test(storedHash) ||
      !crypto.timingSafeEqual(providedBuffer, storedBuffer)
    ) {
      return res.status(401).json({
        message: "Invalid webhook credentials"
      });
    }

    const incident = await Incident.create({
      title: req.body.title,
      description: req.body.description,
      severity: req.body.severity || "medium",
      service: service._id,
      workspace: service.workspace,
      createdBy: null
    });

    await logIncidentActivity({
      incident: incident._id,
      workspace: service.workspace,
      performedBy: null,
      action: "created",
      details: "Incident created from an incoming webhook alert",
      newValue: incident.status
    });

    res.status(201).json({
      message: "Webhook alert received and incident created",
      incident
    });
  } catch (error) {
    next(error);
  }
};