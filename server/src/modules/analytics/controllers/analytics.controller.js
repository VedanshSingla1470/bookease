
import {
  getDashboardOverview,
  getBookingTrends,
  getServicePerformance,
  getStaffPerformance,
  getCustomerStatistics,
} from "../services/analytics.service.js";

export async function getDashboardOverviewController(req, res, next) {
  try {
    const result = await getDashboardOverview(
      req.params.organizationId,
      req.validatedQuery
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBookingTrendsController(req, res, next) {
  try {
    const result = await getBookingTrends(
      req.params.organizationId,
      req.validatedQuery,
      req.organization.timezone
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getServicePerformanceController(req, res, next) {
  try {
    const result = await getServicePerformance(
      req.params.organizationId,
      req.validatedQuery
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getStaffPerformanceController(req, res, next) {
  try {
    const result = await getStaffPerformance(
      req.params.organizationId,
      req.validatedQuery
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCustomerStatisticsController(req, res, next) {
  try {
    const result = await getCustomerStatistics(
      req.params.organizationId,
      req.validatedQuery
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
