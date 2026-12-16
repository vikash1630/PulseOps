import mongoose from "mongoose";

const workspaceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Workspace name is required"],
            trim: true,
            maxlength: 100
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const Workspace = mongoose.model("Workspace", workspaceSchema);

export default Workspace;