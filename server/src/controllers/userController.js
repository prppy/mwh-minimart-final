import { validationResult } from "express-validator";
import * as userModel from "../models/userModel.js";
import { isAdmin, isStaff } from "../lib/roles.js";

// What residents may change about themselves (the profile page's style pickers)
const RESIDENT_EDITABLE_FIELDS = ["wallpaperType", "backgroundType"];

/** Officers manage residents; only admins may change another staff account */
const canManage = (actor, target) =>
  isAdmin(actor.role) || target.userRole === "resident" || target.id === actor.userId;

// Get all users with filtering
export const getAllUsers = async (req, res) => {
  try {
    // Visitors get names only, for the sign-in list
    if (!req.user) {
      const users = await userModel.findSignInNames();
      return res.json({ success: true, data: { users } });
    }
    if (!isStaff(req.user.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }

    const { role, batchNumber, limit, offset, search, sortBy, sortOrder, includeProfilePicture } =
      req.query;

    const result = await userModel.findMany({
      role,
      batchNumber,
      limit,
      offset,
      search,
      sortBy,
      sortOrder,
      // Lists like the login picker don't need the (large) profile pictures
      includeProfilePicture: includeProfilePicture !== "false",
    });

    // Sanitize user data
    const sanitizedUsers = result.users.map((user) => userModel.sanitize(user));

    res.json({
      success: true,
      data: {
        users: sanitizedUsers,
        pagination: result.pagination,
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};

// Get user by ID
export const readUsersByRole = async (req, res) => {
  try {
    const { role } = req.query;
    const { includeProfilePicture = "true" } = req.query; // Allow excluding profile pictures for performance
    console.log(role);

    if (role !== "resident" && role !== "officer" && role !== "admin") {
      return res.status(400).json({
        message: "Please use a valid user role",
      });
    }

    const result = await userModel.findMany({
      role,
      includeProfilePicture: includeProfilePicture === "true",
    });
    const sanitizedUsers = result.users.map((user) => userModel.sanitize(user));

    return res.status(200).json({
      message: "List of users of role " + role,
      data: {
        users: sanitizedUsers,
        pagination: result.pagination,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    return res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const { includeTransactions = false } = req.query;

    const user = await userModel.findById(parseInt(id), {
      includeResident: true,
      includeOfficer: true,
      includeTransactions: includeTransactions === "true",
    });

    if (!user) {
      return res.status(404).json({
        error: { message: "User not found" },
      });
    }

    const sanitizedUser = userModel.sanitize(user);

    res.json({
      success: true,
      data: sanitizedUser,
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};

// Get user by Role
export const getUserByRole = async (req, res) => {
  try {
    const { role } = req.query;
    const { includeTransactions = false } = req.query;

    const user = await userModel.findById(parseInt(id), {
      includeResident: true,
      includeOfficer: true,
      includeTransactions: includeTransactions === "true",
    });

    if (!user) {
      return res.status(404).json({
        error: { message: "User not found" },
      });
    }

    const sanitizedUser = userModel.sanitize(user);

    res.json({
      success: true,
      data: sanitizedUser,
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};

// Update user profile
export const updateUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: { message: "Validation failed", details: errors.array() },
      });
    }

    const { id } = req.params;
    let updates = req.body;

    if (!isStaff(req.user.role)) {
      const requested = updates.resident ?? {};
      updates = {
        resident: Object.fromEntries(
          RESIDENT_EDITABLE_FIELDS.filter((field) => field in requested).map((field) => [
            field,
            requested[field],
          ])
        ),
      };
    } else {
      const target = await userModel.findById(parseInt(id));
      if (target && !canManage(req.user, target)) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }
    }

    const updatedUser = await userModel.updateProfile(parseInt(id), updates);

    const sanitizedUser = userModel.sanitize(updatedUser);

    res.json({
      success: true,
      data: sanitizedUser,
    });
  } catch (error) {
    console.error("Update user error:", error);
    if (error.message === "User not found") {
      return res.status(404).json({
        error: { message: error.message },
      });
    }
    res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const target = await userModel.findById(parseInt(id));
    if (target && !canManage(req.user, target)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }

    await userModel.softDelete(parseInt(id));

    res.json({
      success: true,
      data: { message: "User deleted successfully" },
    });
  } catch (error) {
    console.error("Delete user error:", error);
    if (
      error.message.includes("Cannot delete user with existing transactions")
    ) {
      return res.status(400).json({
        error: { message: error.message },
      });
    }
    res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};

// Change user password
export const changePassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: { message: "Validation failed", details: errors.array() },
      });
    }

    const { id } = req.params;
    const { currentPassword, newPassword } = req.body;

    // Check if user can change this password
    const requestedUserId = parseInt(id);
    const currentUserId = req.user.userId;
    const userRole = req.user.role;

    if (
      requestedUserId !== currentUserId &&
      !["officer", "admin"].includes(userRole)
    ) {
      return res.status(403).json({
        error: { message: "Access denied" },
      });
    }

    await userModel.changePassword(
      requestedUserId,
      currentPassword,
      newPassword
    );

    res.json({
      success: true,
      data: { message: "Password changed successfully" },
    });
  } catch (error) {
    console.error("Change password error:", error);
    if (error.message === "User not found") {
      return res.status(404).json({
        error: { message: error.message },
      });
    }
    if (error.message === "Current password is incorrect") {
      return res.status(400).json({
        error: { message: error.message },
      });
    }
    res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};

// Get user statistics
const getUserStatistics = async (req, res) => {
  try {
    const statistics = await userModel.getStatistics();

    res.json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    console.error("Get user statistics error:", error);
    res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};

// Get current user profile
const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await userModel.findById(userId, {
      includeResident: true,
      includeOfficer: true,
    });

    if (!user) {
      return res.status(404).json({
        error: { message: "User not found" },
      });
    }

    const sanitizedUser = userModel.sanitize(user);

    res.json({
      success: true,
      data: sanitizedUser,
    });
  } catch (error) {
    console.error("Get current user error:", error);
    res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};

// Update current user profile
const updateCurrentUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: { message: "Validation failed", details: errors.array() },
      });
    }

    const userId = req.user.userId;
    const updates = req.body;

    // Remove sensitive fields that users shouldn't be able to update themselves
    delete updates.userRole;
    delete updates.passwordHash;
    delete updates.biometricHash;

    const updatedUser = await userModel.updateProfile(userId, updates);

    const sanitizedUser = userModel.sanitize(updatedUser);

    res.json({
      success: true,
      data: sanitizedUser,
    });
  } catch (error) {
    console.error("Update current user error:", error);
    if (error.message === "User not found") {
      return res.status(404).json({
        error: { message: error.message },
      });
    }
    res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};

// Upload profile picture
const uploadProfilePicture = async (req, res) => {
  try {
    const userId = req.user.userId;

    if (!req.file) {
      return res.status(400).json({
        error: { message: "No file uploaded" },
      });
    }

    // Update user with profile picture
    const updatedUser = await userModel.updateProfile(userId, {
      profilePicture: req.file.buffer,
    });

    const sanitizedUser = userModel.sanitize(updatedUser);

    res.json({
      success: true,
      data: sanitizedUser,
    });
  } catch (error) {
    console.error("Upload profile picture error:", error);
    res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};

// Search users
const searchUsers = async (req, res) => {
  try {
    const { q: search, role, limit = 20 } = req.query;

    if (!search) {
      return res.status(400).json({
        error: { message: "Search query is required" },
      });
    }

    const result = await userModel.findMany({
      search,
      role,
      limit,
      offset: 0,
    });

    const sanitizedUsers = result.users.map((user) => userModel.sanitize(user));

    res.json({
      success: true,
      data: sanitizedUsers,
    });
  } catch (error) {
    console.error("Search users error:", error);
    res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
};
