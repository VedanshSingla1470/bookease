
import mongoose from "mongoose";

import Review from "../models/review.model.js";
import Booking from "../../bookings/models/booking.model.js";
import Organization from "../../organizations/models/organization.model.js";
import AppError from "../../../common/errors/AppError.js";

async function ensureOrganizationExists(organizationId) {
  const organization = await Organization.findOne({
    _id: organizationId,
    status: "ACTIVE",
  });

  if (!organization) {
    throw new AppError("Organization not found.", 404);
  }

  return organization;
}

export async function createReview(
  organizationId,
  customerId,
  data
) {
  const session = await mongoose.startSession();

  let createdReviewId;

  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: data.bookingId,
        organization: organizationId,
        customer: customerId,
      }).session(session);

      if (!booking) {
        throw new AppError("Booking not found.", 404);
      }

      if (booking.status === "CANCELLED") {
        throw new AppError(
          "Cancelled appointments cannot be reviewed.",
          400
        );
      }

      if (booking.status === "NO_SHOW") {
        throw new AppError(
          "Appointments marked as no-show cannot be reviewed.",
          400
        );
      }

      if (
        booking.status !== "COMPLETED" &&
        !(
          booking.status === "CONFIRMED" &&
          booking.endAt <= new Date()
        )
      ) {
        throw new AppError(
          "You can review an appointment only after it has finished.",
          400
        );
      }

      const existingReview = await Review.findOne({
        booking: booking._id,
      }).session(session);

      if (existingReview) {
        throw new AppError(
          "You have already reviewed this appointment.",
          409
        );
      }

      const [review] = await Review.create(
        [
          {
            organization: organizationId,
            booking: booking._id,
            customer: customerId,
            service: booking.service,
            staff: booking.staff,
            rating: data.rating,
            title: data.title,
            comment: data.comment,
          },
        ],
        { session }
      );

      // Automatically complete an appointment that has ended.
      if (booking.status === "CONFIRMED") {
        booking.status = "COMPLETED";
        await booking.save({ session });
      }

      createdReviewId = review._id;
    });

    return await Review.findById(createdReviewId)
      .populate("customer", "firstName lastName")
      .populate("service", "name")
      .populate("staff");
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError(
        "A review already exists for this appointment.",
        409
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }
}

export async function getOrganizationReviews(
  organizationId,
  filters = {}
) {
  await ensureOrganizationExists(organizationId);

  const {
    page = 1,
    limit = 10,
    serviceId,
    staffId,
    rating,
  } = filters;

  const query = {
    organization: organizationId,
    status: "PUBLISHED",
  };

  if (serviceId) query.service = serviceId;
  if (staffId) query.staff = staffId;
  if (rating) query.rating = rating;

  const skip = (page - 1) * limit;

  const [reviews, total, summary] = await Promise.all([
    Review.find(query)
      .populate("customer", "firstName lastName")
      .populate("service", "name")
      .populate("staff")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Review.countDocuments(query),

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
          fiveStars: {
            $sum: { $cond: [{ $eq: ["$rating", 5] }, 1, 0] },
          },
          fourStars: {
            $sum: { $cond: [{ $eq: ["$rating", 4] }, 1, 0] },
          },
          threeStars: {
            $sum: { $cond: [{ $eq: ["$rating", 3] }, 1, 0] },
          },
          twoStars: {
            $sum: { $cond: [{ $eq: ["$rating", 2] }, 1, 0] },
          },
          oneStar: {
            $sum: { $cond: [{ $eq: ["$rating", 1] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          _id: 0,
          averageRating: { $round: ["$averageRating", 2] },
          totalReviews: 1,
          fiveStars: 1,
          fourStars: 1,
          threeStars: 1,
          twoStars: 1,
          oneStar: 1,
        },
      },
    ]),
  ]);

  return {
    summary: summary[0] || {
      averageRating: 0,
      totalReviews: 0,
      fiveStars: 0,
      fourStars: 0,
      threeStars: 0,
      twoStars: 0,
      oneStar: 0,
    },
    reviews,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function getCustomerReviews(
  organizationId,
  customerId,
  { page = 1, limit = 10 } = {}
) {
  await ensureOrganizationExists(organizationId);

  const skip = (page - 1) * limit;

  const filter = {
    organization: organizationId,
    customer: customerId,
  };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("service", "name")
      .populate("staff")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Review.countDocuments(filter),
  ]);

  return {
    reviews,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function getReviewsForManagement(
  organizationId,
  filters = {}
) {
  await ensureOrganizationExists(organizationId);

  const {
    page = 1,
    limit = 20,
    status,
    rating,
  } = filters;

  const query = { organization: organizationId };

  if (status) query.status = status;
  if (rating) query.rating = rating;

  const skip = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    Review.find(query)
      .populate("customer", "firstName lastName email")
      .populate("service", "name")
      .populate("staff")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Review.countDocuments(query),
  ]);

  return {
    reviews,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function updateReviewStatus(
  organizationId,
  reviewId,
  status
) {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new AppError("Invalid review ID.", 400);
  }

  const review = await Review.findOneAndUpdate(
    {
      _id: reviewId,
      organization: organizationId,
    },
    { $set: { status } },
    { new: true, runValidators: true }
  );

  if (!review) {
    throw new AppError("Review not found.", 404);
  }

  return review;
}

export async function respondToReview(
  organizationId,
  reviewId,
  actorId,
  message
) {
  if (!mongoose.isValidObjectId(reviewId)) {
    throw new AppError("Invalid review ID.", 400);
  }

  const review = await Review.findOneAndUpdate(
    {
      _id: reviewId,
      organization: organizationId,
    },
    {
      $set: {
        businessResponse: {
          message,
          respondedBy: actorId,
          respondedAt: new Date(),
        },
      },
    },
    { new: true, runValidators: true }
  )
    .populate("customer", "firstName lastName")
    .populate("businessResponse.respondedBy", "firstName lastName");

  if (!review) {
    throw new AppError("Review not found.", 404);
  }

  return review;
}
