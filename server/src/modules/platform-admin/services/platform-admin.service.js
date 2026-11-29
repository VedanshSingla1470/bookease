
import mongoose from "mongoose";

import User from "../../users/models/user.model.js";
import Organization from "../../organizations/models/organization.model.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getPagination = (query = {}) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(query.limit, 10) || 10)
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const buildPagination = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});

export const getDashboardStats = async () => {
  const [
    totalUsers,
    activeUsers,
    suspendedUsers,
    totalOrganizations,
    activeOrganizations,
    suspendedOrganizations,
    totalBookings,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ status: "ACTIVE" }),
    User.countDocuments({ status: "SUSPENDED" }),

    Organization.countDocuments(),
    Organization.countDocuments({ status: "ACTIVE" }),
    Organization.countDocuments({ status: "SUSPENDED" }),

    mongoose.connection.collection("bookings").countDocuments(),
  ]);

  return {
    users: {
      total: totalUsers,
      active: activeUsers,
      suspended: suspendedUsers,
    },
    organizations: {
      total: totalOrganizations,
      active: activeOrganizations,
      suspended: suspendedOrganizations,
    },
    bookings: {
      total: totalBookings,
    },
  };
};

export const getOrganizations = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);

  const filter = {};

  if (query.status) {
    const allowedStatuses = ["ACTIVE", "SUSPENDED", "ARCHIVED"];

    if (!allowedStatuses.includes(query.status)) {
      throw createError("Invalid organization status.");
    }

    filter.status = query.status;
  }

  if (query.search?.trim()) {
    const search = escapeRegex(query.search.trim());

    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { slug: { $regex: search, $options: "i" } },
      { contactEmail: { $regex: search, $options: "i" } },
    ];
  }

  const [organizations, total] = await Promise.all([
    Organization.find(filter)
      .populate("createdBy", "firstName lastName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Organization.countDocuments(filter),
  ]);

  return {
    organizations,
    pagination: buildPagination(page, limit, total),
  };
};

export const updateOrganizationStatus = async (
  organizationId,
  status
) => {
  if (!mongoose.isValidObjectId(organizationId)) {
    throw createError("Invalid organization ID.");
  }

  const allowedStatuses = ["ACTIVE", "SUSPENDED", "ARCHIVED"];

  if (!allowedStatuses.includes(status)) {
    throw createError("Invalid organization status.");
  }

  const organization = await Organization.findByIdAndUpdate(
    organizationId,
    { $set: { status } },
    { new: true, runValidators: true }
  );

  if (!organization) {
    throw createError("Organization not found.", 404);
  }

  return organization;
};

export const getUsers = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);

  const filter = {};

  if (query.status) {
    const allowedStatuses = ["ACTIVE", "SUSPENDED"];

    if (!allowedStatuses.includes(query.status)) {
      throw createError("Invalid user status.");
    }

    filter.status = query.status;
  }

  if (query.role) {
    const allowedRoles = ["USER", "PLATFORM_ADMIN"];

    if (!allowedRoles.includes(query.role)) {
      throw createError("Invalid platform role.");
    }

    filter.platformRole = query.role;
  }

  if (query.search?.trim()) {
    const search = escapeRegex(query.search.trim());

    filter.$or = [
      { firstName: { $regex: search, $options: "i" } },
      { lastName: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select(
        "firstName lastName email platformRole status isEmailVerified lastLoginAt createdAt"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: buildPagination(page, limit, total),
  };
};

export const updateUserStatus = async (
  userId,
  status,
  actorId
) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw createError("Invalid user ID.");
  }

  if (!["ACTIVE", "SUSPENDED"].includes(status)) {
    throw createError("Invalid user status.");
  }

  if (String(userId) === String(actorId) && status === "SUSPENDED") {
    throw createError("You cannot suspend your own account.", 403);
  }

  const targetUser = await User.findById(userId);

  if (!targetUser) {
    throw createError("User not found.", 404);
  }

  if (targetUser.platformRole === "PLATFORM_ADMIN") {
    throw createError(
      "Platform administrator accounts cannot be modified through this action.",
      403
    );
  }

  targetUser.status = status;
  await targetUser.save();

  return {
    id: targetUser._id,
    firstName: targetUser.firstName,
    lastName: targetUser.lastName,
    email: targetUser.email,
    platformRole: targetUser.platformRole,
    status: targetUser.status,
  };
};
