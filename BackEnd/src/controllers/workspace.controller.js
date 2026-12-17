import User from "../models/user.model.js";
import Workspace from "../models/workspace.model.js";
import mongoose from "mongoose";


export const addWorkspaceMember = async (req, res, next) => {
    try {
        const { fullName, email, password } = req.body;

        // Verify that the workspace exists and is active
        const workspace = await Workspace.findOne({
            _id: req.user.workspaceId,
            isActive: true
        });

        if (!workspace) {
            return res.status(404).json({
                success: false,
                message: "Workspace not found or inactive"
            });
        }

        // Check whether email is already registered
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            });
        }

        // Create member inside the existing workspace
        const member = await User.create({
            fullName,
            email,
            password,
            role: "engineer",
            workspace: workspace._id
        });

        return res.status(201).json({
            success: true,
            message: "Team member added successfully",
            data: {
                member: {
                    id: member._id,
                    fullName: member.fullName,
                    email: member.email,
                    role: member.role,
                    workspace: member.workspace,
                    isActive: member.isActive,
                    createdAt: member.createdAt
                }
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            });
        }

        next(error);
    }
};

export const getWorkspaceMembers = async (req, res, next) => {
    try {
        const workspace = await Workspace.findOne({
            _id: req.user.workspaceId,
            isActive: true
        });

        if (!workspace) {
            return res.status(404).json({
                success: false,
                message: "Workspace not found or inactive"
            });
        }

        const members = await User.find({
            workspace: workspace._id
        })
            .select("fullName email role isActive createdAt")
            .sort({ createdAt: 1 });

        const formattedMembers = members.map(member => ({
            id: member._id,
            fullName: member.fullName,
            email: member.email,
            role: member.role,
            isActive: member.isActive,
            isOwner: workspace.owner?.toString() === member._id.toString(),
            createdAt: member.createdAt
        }));

        return res.status(200).json({
            success: true,
            count: formattedMembers.length,
            data: { members: formattedMembers }
        });
    } catch (error) {
        next(error);
    }
};


export const getWorkspaceMemberById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid member ID"
            });
        }

        const member = await User.findOne({
            _id: id,
            workspace: req.user.workspaceId
        }).select("fullName email role isActive createdAt");

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Workspace member not found"
            });
        }

        const workspace = await Workspace.findOne({
            _id: req.user.workspaceId,
            isActive: true
        });

        if (!workspace) {
            return res.status(404).json({
                success: false,
                message: "Workspace not found or inactive"
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                member: {
                    id: member._id,
                    fullName: member.fullName,
                    email: member.email,
                    role: member.role,
                    isActive: member.isActive,
                    isOwner: workspace.owner?.toString() === member._id.toString(),
                    createdAt: member.createdAt
                }
            }
        });
    } catch (error) {
        next(error);
    }
};


export const updateWorkspaceMemberRole = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid member ID"
            });
        }

        const workspace = await Workspace.findOne({
            _id: req.user.workspaceId,
            isActive: true
        });

        if (!workspace) {
            return res.status(404).json({
                success: false,
                message: "Workspace not found"
            });
        }

        // Prevent changing the workspace owner's role
        if (workspace.owner?.toString() === id) {
            return res.status(403).json({
                success: false,
                message: "Workspace owner's role cannot be changed"
            });
        }

        const member = await User.findOne({
            _id: id,
            workspace: workspace._id,
            isActive: true
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Active workspace member not found"
            });
        }

        member.role = role;
        await member.save();

        return res.status(200).json({
            success: true,
            message: "Member role updated successfully",
            data: {
                member: {
                    id: member._id,
                    fullName: member.fullName,
                    email: member.email,
                    role: member.role
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

export const deactivateWorkspaceMember = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid member ID"
            });
        }

        const workspace = await Workspace.findOne({
            _id: req.user.workspaceId,
            isActive: true
        });

        if (!workspace) {
            return res.status(404).json({
                success: false,
                message: "Workspace not found"
            });
        }

        // Protect workspace owner
        if (workspace.owner?.toString() === id) {
            return res.status(403).json({
                success: false,
                message: "Workspace owner cannot be deactivated"
            });
        }

        // Prevent admins from deactivating themselves
        if (req.user.userId === id) {
            return res.status(403).json({
                success: false,
                message: "You cannot deactivate your own account"
            });
        }

        const member = await User.findOne({
            _id: id,
            workspace: workspace._id,
            isActive: true
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Active workspace member not found"
            });
        }

        member.isActive = false;
        await member.save();

        return res.status(200).json({
            success: true,
            message: "Workspace member deactivated successfully"
        });

    } catch (error) {
        next(error);
    }
};