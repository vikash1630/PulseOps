import mongoose from "mongoose";
import Incident from "../models/incident.model.js";
import Service from "../models/service.model.js";
import logIncidentActivity from "../utils/incidentActivity.js";
import User from "../models/user.model.js";
import IncidentActivity from "../models/incidentActivity.model.js";

// Create incident
export const createIncident = async (req, res, next) => {
    try {
        const { title, description, severity, serviceId } = req.body;

        const service = await Service.findOne({
            _id: serviceId,
            workspace: req.user.workspaceId,
            isActive: true
        });

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Active service not found in your workspace"
            });
        }

        const incident = await Incident.create({
            title,
            description,
            severity,
            service: service._id,
            workspace: req.user.workspaceId,
            createdBy: req.user.userId
        });

        await logIncidentActivity({
            incident: incident._id,
            workspace: req.user.workspaceId,
            performedBy: req.user.userId,
            action: "created",
            details: `Incident "${incident.title}" was created`,
            newValue: incident.status
        });

        return res.status(201).json({
            success: true,
            message: "Incident created successfully",
            data: { incident }
        });
    } catch (error) {
        next(error);
    }
};

// Get all incidents with optional filters
export const getIncidents = async (req, res, next) => {
    try {
        const filter = {
            workspace: req.user.workspaceId
        };

        const { status, severity, serviceId } = req.query;

        if (status) filter.status = status;
        if (severity) filter.severity = severity;

        if (serviceId) {
            if (!mongoose.Types.ObjectId.isValid(serviceId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid service ID"
                });
            }
            filter.service = serviceId;
        }

        const incidents = await Incident.find(filter)
            .populate("service", "name environment")
            .populate("assignedTo", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: incidents.length,
            data: { incidents }
        });
    } catch (error) {
        next(error);
    }
};

// Get incident by ID
export const getIncidentById = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID"
            });
        }

        const incident = await Incident.findOne({
            _id: req.params.id,
            workspace: req.user.workspaceId
        })
            .populate("service", "name environment")
            .populate("assignedTo", "fullName email")
            .populate("createdBy", "fullName email");

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: { incident }
        });
    } catch (error) {
        next(error);
    }
};

// Update incident
export const updateIncident = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID"
            });
        }

        // Find existing incident within the user's workspace
        const existingIncident = await Incident.findOne({
            _id: req.params.id,
            workspace: req.user.workspaceId
        });

        if (!existingIncident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        const updates = { ...req.body };

        // Preserve the original resolution timestamp
        if (updates.status !== undefined) {
            if (updates.status === "resolved") {
                updates.resolvedAt =
                    existingIncident.resolvedAt || new Date();
            } else {
                updates.resolvedAt = null;
            }
        }

        // Update incident
        const incident = await Incident.findOneAndUpdate(
            {
                _id: req.params.id,
                workspace: req.user.workspaceId
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("service", "name environment")
            .populate("assignedTo", "fullName email");

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        // Record status and severity changes
        const activities = [];

        // Record title and description updates
        for (const field of ["title", "description"]) {
            if (
                updates[field] !== undefined &&
                updates[field] !== existingIncident[field]
            ) {
                activities.push(
                    logIncidentActivity({
                        incident: incident._id,
                        workspace: req.user.workspaceId,
                        performedBy: req.user.userId,
                        action: "updated",
                        details: `${field} updated`,
                        oldValue: existingIncident[field] || "",
                        newValue: updates[field] || ""
                    })
                );
            }
        }

        await Promise.all(activities);

        return res.status(200).json({
            success: true,
            message: "Incident updated successfully",
            data: { incident }
        });

    } catch (error) {
        next(error);
    }
};

export const assignIncident = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { userId } = req.body;
        const workspaceId = req.user.workspaceId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid incident ID" });
        }

        const incident = await Incident.findOne({
            _id: id,
            workspace: workspaceId
        });

        if (!incident) {
            return res.status(404).json({ message: "Incident not found" });
        }

        const user = await User.findOne({
            _id: userId,
            workspace: workspaceId,
            isActive: true
        });

        if (!user) {
            return res.status(404).json({
                message: "Active workspace user not found"
            });
        }

        const previousAssignee = incident.assignedTo;

        incident.assignedTo = user._id;
        await incident.save();

        await logIncidentActivity({
            incident: incident._id,
            workspace: workspaceId,
            performedBy: req.user.userId,
            action: "assigned",
            details: `Incident assigned to ${user.fullName}`,
            oldValue: previousAssignee?.toString() || null,
            newValue: user._id.toString()
        });

        await incident.populate("assignedTo", "fullName email");

        res.status(200).json({
            message: "Incident assigned successfully",
            incident
        });
    } catch (error) {
        next(error);
    }
};

export const getIncidentActivities = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid incident ID" });
        }

        const incident = await Incident.findOne({
            _id: id,
            workspace: req.user.workspaceId
        });

        if (!incident) {
            return res.status(404).json({ message: "Incident not found" });
        }

        const activities = await IncidentActivity.find({
            incident: id,
            workspace: req.user.workspaceId
        })
            .populate("performedBy", "fullName email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: activities.length,
            activities
        });
    } catch (error) {
        next(error);
    }
};



