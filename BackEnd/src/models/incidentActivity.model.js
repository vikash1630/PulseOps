import mongoose from "mongoose";

const incidentActivitySchema = new mongoose.Schema(
  {
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true
    },
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    action: {
      type: String,
      enum: [
        "created",
        "status_changed",
        "severity_changed",
        "assigned",
        "unassigned",
        "updated"
      ],
      required: true
    },
    details: {
      type: String,
      trim: true,
      maxlength: 500
    },
    oldValue: String,
    newValue: String
  },
  { timestamps: true }
);

incidentActivitySchema.index({ incident: 1, createdAt: 1 });

const IncidentActivity = mongoose.model(
  "IncidentActivity",
  incidentActivitySchema
);

export default IncidentActivity;