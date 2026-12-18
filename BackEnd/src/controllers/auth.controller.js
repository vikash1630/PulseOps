import jwt from "jsonwebtoken";

import User from "../models/user.model.js";
import Workspace from "../models/workspace.model.js";

const COOKIE_NAME = "pulseops_token";

// Shared cookie options for setting and clearing authentication cookies
const getCookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
});

const generateToken = (user) => {
    return jwt.sign(
        {
            userId: user._id.toString(),
            workspaceId: user.workspace.toString(),
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "7d"
        }
    );
};

const setAuthCookie = (res, token) => {
    res.cookie(COOKIE_NAME, token, {
        ...getCookieOptions(),
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
};

export const register = async (req, res, next) => {
    let workspace;
    let user;

    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const { fullName, email, password, workspaceName } = req.body;

        // Check for an existing account
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            });
        }

        // Create workspace
        workspace = await Workspace.create({
            name: workspaceName
        });

        // Create workspace administrator
        user = await User.create({
            fullName,
            email,
            password,
            role: "admin",
            workspace: workspace._id
        });

        // Assign workspace owner
        workspace.owner = user._id;
        await workspace.save();

        // Generate authentication token
        const token = generateToken(user);

        setAuthCookie(res, token);

        return res.status(201).json({
            success: true,
            message: "Account registered successfully",
            data: {
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role,
                    workspace: user.workspace
                },
                workspace: {
                    id: workspace._id,
                    name: workspace.name
                }
            }
        });

    } catch (error) {

        // Roll back partially created records
        if (workspace) {
            await Promise.allSettled([
                user
                    ? User.deleteOne({ _id: user._id })
                    : Promise.resolve(),

                Workspace.deleteOne({ _id: workspace._id })
            ]);
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            });
        }

        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const { email, password } = req.body;

        const user = await User.findOne({ email }).select("+password");

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user);
        setAuthCookie(res, token);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role,
                    workspace: user.workspace
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

export const logout = (req, res) => {
    res.clearCookie(COOKIE_NAME, getCookieOptions());

    return res.status(200).json({
        success: true,
        message: "Logout successful"
    });
};

export const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId)
            .populate("workspace", "name");

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "User account not found or inactive"
            });
        }

        return res.status(200).json({
            success: true,
            data: { user }
        });
    } catch (error) {
        next(error);
    }
};