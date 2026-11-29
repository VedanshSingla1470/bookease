
import mongoose from "mongoose";
import Booking from "../models/booking.model.js";

const transitionBooking = async ({
  organizationId,
  bookingId,
  nextStatus,
}) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    const error = new Error("Invalid booking ID.");
    error.statusCode = 400;
    throw error;
  }

  const booking = await Booking.findOne({
    _id: bookingId,
    organization: organizationId,
  });

  if (!booking) {
    const error = new Error("Booking not found.");
    error.statusCode = 404;
    throw error;
  }

  if (booking.status !== "CONFIRMED") {
    const error = new Error(
      `Only confirmed bookings can be marked as ${nextStatus.toLowerCase()}.`
    );
    error.statusCode = 409;
    throw error;
  }

  if (new Date(booking.endAt).getTime() > Date.now()) {
    const error = new Error(
      "This appointment cannot be updated before its scheduled end time."
    );
    error.statusCode = 409;
    throw error;
  }

  // Atomic conditional update prevents two concurrent status transitions.
  const updatedBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      organization: organizationId,
      status: "CONFIRMED",
      endAt: { $lte: new Date() },
    },
    {
      $set: { status: nextStatus },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .populate("customer", "firstName lastName email")
    .populate("staff", "jobTitle")
    .populate("service", "name");

  if (!updatedBooking) {
    const error = new Error(
      "Booking status could not be updated. Refresh and try again."
    );
    error.statusCode = 409;
    throw error;
  }

  return updatedBooking;
};

export const completeBooking = async (req, res, next) => {
  try {
    const booking = await transitionBooking({
      organizationId: req.params.organizationId,
      bookingId: req.params.bookingId,
      nextStatus: "COMPLETED",
    });

    res.status(200).json({
      success: true,
      message: "Booking marked as completed.",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

export const markBookingNoShow = async (req, res, next) => {
  try {
    const booking = await transitionBooking({
      organizationId: req.params.organizationId,
      bookingId: req.params.bookingId,
      nextStatus: "NO_SHOW",
    });

    res.status(200).json({
      success: true,
      message: "Booking marked as no-show.",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};
