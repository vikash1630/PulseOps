import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ""
    },
    severity: {
      type: String,
      enum: ["critical", "high", "medium", "low"],
      default: "medium"
    },
    status: {
      type: String,
      enum: ["open", "acknowledged", "investigating", "resolved"],
      default: "open"
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true
    },
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    resolvedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

incidentSchema.index({ workspace: 1, status: 1, createdAt: -1 });
incidentSchema.index({ workspace: 1, severity: 1 });

const Incident = mongoose.model("Incident", incidentSchema);

export default Incident;