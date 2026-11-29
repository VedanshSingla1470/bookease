
import Booking from "../models/booking.model.js";
import Review from "../../reviews/models/review.model.js";

export const getCustomerBookings = async (req, res, next) => {
    try {
        const {
            status,
            page = 1,
            limit = 10,
            from,
            to,
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));

        const filter = {
            customer: req.user.id,
        };

        if (status && status !== "ALL") {
            const allowedStatuses = [
                "CONFIRMED",
                "CANCELLED",
                "COMPLETED",
                "NO_SHOW",
            ];

            if (!allowedStatuses.includes(status)) {
                const error = new Error("Invalid booking status.");
                error.statusCode = 400;
                throw error;
            }

            filter.status = status;
        }

        if (from || to) {
            filter.startAt = {};

            if (from) {
                const fromDate = new Date(from);

                if (Number.isNaN(fromDate.getTime())) {
                    const error = new Error("Invalid from date.");
                    error.statusCode = 400;
                    throw error;
                }

                filter.startAt.$gte = fromDate;
            }

            if (to) {
                const toDate = new Date(to);

                if (Number.isNaN(toDate.getTime())) {
                    const error = new Error("Invalid to date.");
                    error.statusCode = 400;
                    throw error;
                }

                filter.startAt.$lte = toDate;
            }
        }

        const [bookings, total] = await Promise.all([
            Booking.find(filter)
                .populate(
                    "organization",
                    "name slug phone contactEmail address timezone"
                )
                .populate("service", "name durationMinutes")
                .populate("staff", "jobTitle")
                .sort({ startAt: -1 })
                .skip((currentPage - 1) * pageSize)
                .limit(pageSize)
                .lean(),

            Booking.countDocuments(filter),
        ]);

        const bookingIds = bookings.map((booking) => booking._id);

        const existingReviews = await Review.find({
            customer: req.user.id,
            booking: { $in: bookingIds },
        })
            .select("booking")
            .lean();

        const reviewedBookingIds = new Set(
            existingReviews.map((review) => String(review.booking))
        );

        const bookingsWithReviewStatus = bookings.map((booking) => ({
            ...booking,
            hasReview: reviewedBookingIds.has(String(booking._id)),
        }));

        res.status(200).json({
            success: true,
            data: {
                bookings: bookingsWithReviewStatus,
                pagination: {
                    page: currentPage,
                    limit: pageSize,
                    total,
                    totalPages: Math.ceil(total / pageSize),
                },
            },
        });
    } catch (error) {
        next(error);
    }
};
