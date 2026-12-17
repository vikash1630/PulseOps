import mongoose from "mongoose";

import Incident from "../models/incident.model.js";
import Service from "../models/service.model.js";

export const getDashboardMetrics = async (req, res, next) => {
  try {
    const workspaceId = new mongoose.Types.ObjectId(
      req.user.workspaceId
    );

    const [
      totalServices,
      totalIncidents,
      openIncidents,
      resolvedIncidents,
      severityCounts,
      recentIncidents
    ] = await Promise.all([

      Service.countDocuments({
        workspace: workspaceId,
        isActive: true
      }),

      Incident.countDocuments({
        workspace: workspaceId
      }),

      Incident.countDocuments({
        workspace: workspaceId,
        status: { $in: ["open", "acknowledged", "investigating"] }
      }),

      Incident.countDocuments({
        workspace: workspaceId,
        status: "resolved"
      }),

      Incident.aggregate([
        {
          $match: { workspace: workspaceId }
        },
        {
          $group: {
            _id: "$severity",
            count: { $sum: 1 }
          }
        }
      ]),

      Incident.find({ workspace: workspaceId })
        .select("title severity status createdAt service assignedTo")
        .populate("service", "name environment")
        .populate("assignedTo", "fullName email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    const severityBreakdown = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0
    };

    severityCounts.forEach(item => {
      severityBreakdown[item._id] = item.count;
    });

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalServices,
          totalIncidents,
          openIncidents,
          resolvedIncidents
        },
        severityBreakdown,
        recentIncidents
      }
    });

  } catch (error) {
    next(error);
  }
};