import Service from "../models/service.model.js";
import mongoose from "mongoose";
import {
  generateWebhookSecret,
  hashWebhookSecret
} from "../utils/webhookSecret.js";


export const generateServiceWebhook = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid service ID" });
    }

    const service = await Service.findOne({
      _id: id,
      workspace: req.user.workspaceId,
      isActive: true
    });

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    const secret = generateWebhookSecret();

    service.webhookSecretHash = hashWebhookSecret(secret);
    await service.save();

    res.status(200).json({
      message: "Webhook secret generated successfully",
      webhookSecret: secret
    });
  } catch (error) {
    next(error);
  }
};

export const createService = async (req, res, next) => {
  try {
    const { name, description, environment } = req.body;

    const service = await Service.create({
      name,
      description,
      environment,
      workspace: req.user.workspaceId,
      createdBy: req.user.userId
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: { service }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A service with this name already exists in this workspace"
      });
    }
    next(error);
  }
};

export const getServices = async (req, res, next) => {
  try {
    const services = await Service.find({
      workspace: req.user.workspaceId
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      data: { services }
    });
  } catch (error) {
    next(error);
  }
};

export const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findOne({
      _id: req.params.id,
      workspace: req.user.workspaceId
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: { service }
    });
  } catch (error) {
    next(error);
  }
};

export const updateService = async (req, res, next) => {
  try {
    const service = await Service.findOneAndUpdate(
      {
        _id: req.params.id,
        workspace: req.user.workspaceId
      },
      {
        $set: req.body
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: { service }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findOneAndUpdate(
      {
        _id: req.params.id,
        workspace: req.user.workspaceId,
        isActive: true
      },
      {
        $set: {
          isActive: false
        },
        $unset: {
          webhookSecretHash: ""
        }
      },
      {
        new: true
      }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Active service not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service deactivated successfully"
    });
  } catch (error) {
    next(error);
  }
};

