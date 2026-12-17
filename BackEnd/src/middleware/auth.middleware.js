import jwt from "jsonwebtoken";

import User from "../models/user.model.js";
import Workspace from "../models/workspace.model.js";

const authenticate = async (req, res, next) => {
  let decoded;

  // Step 1: Verify JWT
  try {
    const token = req.cookies?.pulseops_token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    decoded = jwt.verify(token, process.env.JWT_SECRET);

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token"
    });
  }

  // Step 2: Verify current user status and workspace association
  try {
    const user = await User.findOne({
      _id: decoded.userId,
      isActive: true
    }).select("role workspace");

    if (
      !user ||
      !user.workspace ||
      user.workspace.toString() !== decoded.workspaceId
    ) {
      return res.status(401).json({
        success: false,
        message: "User account is inactive or no longer valid"
      });
    }

    // Step 3: Verify workspace is active
    const workspace = await Workspace.findOne({
      _id: user.workspace,
      isActive: true
    });

    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: "Workspace is inactive or unavailable"
      });
    }

    // Step 4: Attach current user information to request
    req.user = {
      userId: user._id.toString(),
      workspaceId: user.workspace.toString(),
      role: user.role
    };

    next();

  } catch (error) {
    next(error);
  }
};

export default authenticate;