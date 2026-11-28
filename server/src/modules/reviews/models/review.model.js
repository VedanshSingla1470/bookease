
import mongoose from "mongoose";

const businessResponseSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    respondedAt: Date,
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      unique: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Staff",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number.",
      },
    },
    title: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ["PUBLISHED", "HIDDEN"],
      default: "PUBLISHED",
    },
    businessResponse: {
      type: businessResponseSchema,
      default: null,
    },
  },
  { timestamps: true }
);

reviewSchema.index({
  organization: 1,
  status: 1,
  createdAt: -1,
});

reviewSchema.index({
  organization: 1,
  service: 1,
  status: 1,
});

reviewSchema.index({
  organization: 1,
  staff: 1,
  status: 1,
});

reviewSchema.index({
  customer: 1,
  createdAt: -1,
});

export default mongoose.model("Review", reviewSchema);
