
import {
  getDashboardStats,
  getOrganizations,
  updateOrganizationStatus,
  getUsers,
  updateUserStatus,
} from "../services/platform-admin.service.js";

export const dashboard = async (req, res, next) => {
  try {
    const stats = await getDashboardStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const listOrganizations = async (req, res, next) => {
  try {
    const result = await getOrganizations(req.query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const changeOrganizationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const organization = await updateOrganizationStatus(
      req.params.organizationId,
      status
    );

    res.status(200).json({
      success: true,
      message: "Organization status updated successfully.",
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

export const listUsers = async (req, res, next) => {
  try {
    const result = await getUsers(req.query);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const changeUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const user = await updateUserStatus(
      req.params.userId,
      status,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "User status updated successfully.",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
