
import mongoose from "mongoose";

import Booking from "../../bookings/models/booking.model.js";
import Review from "../../reviews/models/review.model.js";
import Service from "../../services/models/service.model.js";
import Staff from "../../staff/models/staff.model.js";
import User from "../../users/models/user.model.js";

import AppError from "../../../common/errors/AppError.js";

async function ensureOrganization(organizationId) {
  if (!mongoose.isValidObjectId(organizationId)) {
    throw new AppError("Invalid organization ID.", 400);
  }
}

function buildDateMatch(from, to) {
  const match = {};

  if (from || to) {
    match.startAt = {};

    if (from) {
      match.startAt.$gte = new Date(from);
    }

    if (to) {
      match.startAt.$lte = new Date(to);
    }
  }

  return match;
}

function buildBookingMatch(organizationId, filters = {}) {
  return {
    organization: new mongoose.Types.ObjectId(organizationId),
    ...buildDateMatch(filters.from, filters.to),
  };
}

// 1. Main dashboard overview.
export async function getDashboardOverview(
  organizationId,
  filters = {}
) {
  await ensureOrganization(organizationId);

  const match = buildBookingMatch(organizationId, filters);
  const now = new Date();

  const [bookingStats, customerCount, serviceCount, staffCount, reviewStats] =
    await Promise.all([
      Booking.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,

            totalBookings: { $sum: 1 },

            confirmedBookings: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "CONFIRMED"] },
                  1,
                  0,
                ],
              },
            },

            completedBookings: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "COMPLETED"] },
                  1,
                  0,
                ],
              },
            },

            cancelledBookings: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "CANCELLED"] },
                  1,
                  0,
                ],
              },
            },

            noShowBookings: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "NO_SHOW"] },
                  1,
                  0,
                ],
              },
            },

            upcomingBookings: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$status", "CONFIRMED"] },
                      { $gte: ["$startAt", now] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },

            bookingValue: {
              $sum: {
                $cond: [
                  {
                    $in: [
                      "$status",
                      ["CONFIRMED", "COMPLETED"],
                    ],
                  },
                  "$serviceSnapshot.price",
                  0,
                ],
              },
            },
          },
        },
        {
          $project: {
            _id: 0,
            totalBookings: 1,
            confirmedBookings: 1,
            completedBookings: 1,
            cancelledBookings: 1,
            noShowBookings: 1,
            upcomingBookings: 1,
            bookingValue: 1,
          },
        },
      ]),

      // Distinct customers with bookings in the selected period.
      Booking.distinct("customer", match),

      Service.countDocuments({
        organization: organizationId,
        status: "ACTIVE",
      }),

      Staff.countDocuments({
        organization: organizationId,
        status: "ACTIVE",
      }),

      Review.aggregate([
        {
          $match: {
            organization: new mongoose.Types.ObjectId(organizationId),
            status: "PUBLISHED",
          },
        },
        {
          $group: {
            _id: null,
            averageRating: { $avg: "$rating" },
            totalReviews: { $sum: 1 },
          },
        },
      ]),
    ]);

  const stats = bookingStats[0] || {
    totalBookings: 0,
    confirmedBookings: 0,
    completedBookings: 0,
    cancelledBookings: 0,
    noShowBookings: 0,
    upcomingBookings: 0,
    bookingValue: 0,
  };

  const reviews = reviewStats[0] || {
    averageRating: 0,
    totalReviews: 0,
  };

  return {
    bookings: stats,
    customers: {
      total: customerCount.length,
    },
    business: {
      activeServices: serviceCount,
      activeStaff: staffCount,
    },
    reviews: {
      averageRating: Number(
        (reviews.averageRating || 0).toFixed(2)
      ),
      totalReviews: reviews.totalReviews,
    },
  };
}

// 2. Booking trends.
export async function getBookingTrends(
  organizationId,
  filters = {},
  timezone = "Asia/Kolkata"
) {
  await ensureOrganization(organizationId);

  const match = buildBookingMatch(organizationId, filters);

  return Booking.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$startAt",
            timezone,
          },
        },

        totalBookings: { $sum: 1 },

        completedBookings: {
          $sum: {
            $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0],
          },
        },

        cancelledBookings: {
          $sum: {
            $cond: [{ $eq: ["$status", "CANCELLED"] }, 1, 0],
          },
        },

        confirmedBookings: {
          $sum: {
            $cond: [{ $eq: ["$status", "CONFIRMED"] }, 1, 0],
          },
        },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        date: "$_id",
        totalBookings: 1,
        completedBookings: 1,
        cancelledBookings: 1,
        confirmedBookings: 1,
      },
    },
  ]);
}

// 3. Service performance.
export async function getServicePerformance(
  organizationId,
  filters = {}
) {
  await ensureOrganization(organizationId);

  const match = buildBookingMatch(organizationId, filters);

  return Booking.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$service",
        serviceName: {
          $first: "$serviceSnapshot.name",
        },
        totalBookings: { $sum: 1 },
        completedBookings: {
          $sum: {
            $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0],
          },
        },
        bookingValue: {
          $sum: {
            $cond: [
              {
                $in: [
                  "$status",
                  ["CONFIRMED", "COMPLETED"],
                ],
              },
              "$serviceSnapshot.price",
              0,
            ],
          },
        },
      },
    },
    {
      $sort: {
        totalBookings: -1,
      },
    },
    {
      $project: {
        _id: 0,
        serviceId: "$_id",
        serviceName: 1,
        totalBookings: 1,
        completedBookings: 1,
        bookingValue: 1,
      },
    },
  ]);
}

// 4. Staff performance.
export async function getStaffPerformance(
  organizationId,
  filters = {}
) {
  await ensureOrganization(organizationId);

  const match = buildBookingMatch(organizationId, filters);

  return Booking.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$staff",
        totalBookings: { $sum: 1 },
        completedBookings: {
          $sum: {
            $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0],
          },
        },
        cancelledBookings: {
          $sum: {
            $cond: [{ $eq: ["$status", "CANCELLED"] }, 1, 0],
          },
        },
        bookingValue: {
          $sum: {
            $cond: [
              {
                $in: [
                  "$status",
                  ["CONFIRMED", "COMPLETED"],
                ],
              },
              "$serviceSnapshot.price",
              0,
            ],
          },
        },
      },
    },
    {
      $lookup: {
        from: Staff.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "staffDetails",
      },
    },
    {
      $unwind: {
        path: "$staffDetails",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $match: {
        "staffDetails.organization": new mongoose.Types.ObjectId(
          organizationId
        ),
      },
    },
    {
      $project: {
        _id: 0,
        staffId: "$_id",
        staffName: {
          $ifNull: ["$staffDetails.jobTitle", "Staff member"],
        },
        totalBookings: 1,
        completedBookings: 1,
        cancelledBookings: 1,
        bookingValue: 1,
      },
    },
    {
      $sort: {
        totalBookings: -1,
      },
    },
  ]);
}

// 5. Customer statistics.
export async function getCustomerStatistics(
  organizationId,
  filters = {}
) {
  await ensureOrganization(organizationId);

  const match = buildBookingMatch(organizationId, filters);

  const [customerStats, customersWithBookings] = await Promise.all([
    Booking.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$customer",
          totalBookings: { $sum: 1 },
          completedBookings: {
            $sum: {
              $cond: [
                { $eq: ["$status", "COMPLETED"] },
                1,
                0,
              ],
            },
          },
          bookingValue: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$status",
                    ["CONFIRMED", "COMPLETED"],
                  ],
                },
                "$serviceSnapshot.price",
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          totalBookings: -1,
        },
      },
      { $limit: 10 },
      {
        $lookup: {
          from: User.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "customer",
        },
      },
      { $unwind: "$customer" },
      {
        $project: {
          _id: 0,
          customerId: "$_id",
          firstName: "$customer.firstName",
          lastName: "$customer.lastName",
          email: "$customer.email",
          totalBookings: 1,
          completedBookings: 1,
          bookingValue: 1,
        },
      },
    ]),

    Booking.distinct("customer", match),
  ]);

  return {
    topCustomers: customerStats,
    customersWithBookings: customersWithBookings.length,
  };
}
