
import mongoose from "mongoose";

import Organization from "../../organizations/models/organization.model.js";
import Service from "../../services/models/service.model.js";
import Staff from "../../staff/models/staff.model.js";

import {
  getAvailableSlotsForService,
  createBooking,
} from "../../bookings/services/booking.service.js";

const sendError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getOrganization = async (organizationId) => {
  if (!validObjectId(organizationId)) {
    throw sendError("Invalid organization ID.", 400);
  }

  const organization = await Organization.findOne({
    _id: organizationId,
    status: "ACTIVE",
  });

  if (!organization) {
    throw sendError("Organization not found.", 404);
  }

  return organization;
};

const getActiveService = async (organizationId, serviceId) => {
  if (!validObjectId(serviceId)) {
    throw sendError("Invalid service ID.", 400);
  }

  const service = await Service.findOne({
    _id: serviceId,
    organization: organizationId,
    status: "ACTIVE",
  });

  if (!service) {
    throw sendError("Service not found or unavailable.", 404);
  }

  return service;
};

// GET /organizations/:slug
export const getPublicOrganization = async (req, res, next) => {
  try {
    const organization = await Organization.findOne({
      slug: req.params.slug,
      status: "ACTIVE",
    }).select(
      "name slug description industry contactEmail phone website address timezone"
    );

    if (!organization) {
      throw sendError("Business not found.", 404);
    }

    res.status(200).json({
      success: true,
      data: { organization },
    });
  } catch (error) {
    next(error);
  }
};

// GET /organizations/:organizationId/services
export const getPublicServices = async (req, res, next) => {
  try {
    const organization = await getOrganization(req.params.organizationId);

    const services = await Service.find({
      organization: organization._id,
      status: "ACTIVE",
    })
      .select("name description durationMinutes price currency")
      .sort({ name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: { services },
    });
  } catch (error) {
    next(error);
  }
};

// GET /organizations/:organizationId/staff
export const getPublicStaff = async (req, res, next) => {
  try {
    const organization = await getOrganization(req.params.organizationId);

    if (req.query.serviceId) {
      await getActiveService(organization._id, req.query.serviceId);
    }

    const staff = await Staff.find({
      organization: organization._id,
      status: "ACTIVE",
    })
      .select("user jobTitle bio specialties calendarColor")
      .populate("user", "firstName lastName")
      .sort({ createdAt: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: { staff },
    });
  } catch (error) {
    next(error);
  }
};

// GET /organizations/:organizationId/availability
export const getPublicAvailability = async (req, res, next) => {
  try {
    const { serviceId, staffId, date } = req.query;
    const organization = await getOrganization(req.params.organizationId);

    if (!serviceId || !date) {
      throw sendError("serviceId and date are required.");
    }

    await getActiveService(organization._id, serviceId);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw sendError("Date must use YYYY-MM-DD format.");
    }

    const staffFilter = {
      organization: organization._id,
      status: "ACTIVE",
    };

    if (staffId) {
      if (!validObjectId(staffId)) {
        throw sendError("Invalid staff ID.");
      }

      staffFilter._id = staffId;
    }

    const staffMembers = await Staff.find(staffFilter).select("_id").lean();

    if (staffId && staffMembers.length === 0) {
      throw sendError("Staff member not found or unavailable.", 404);
    }

    const slotsByStaff = await Promise.all(
      staffMembers.map(async (member) => {
        const result = await getAvailableSlotsForService(
          organization._id,
          serviceId,
          member._id,
          date
        );

        const slots =
          Array.isArray(result)
            ? result
            : result?.slots || result?.data?.slots || [];

        return slots.map((slot) => ({
          ...slot,
          startAt:
            slot.startAt ||
            slot.slotStart ||
            slot.startTime,
          staffId: member._id,
        }));
      })
    );

    const slots = slotsByStaff
      .flat()
      .filter((slot) => slot.startAt)
      .sort(
        (a, b) =>
          new Date(a.startAt).getTime() -
          new Date(b.startAt).getTime()
      );

    res.status(200).json({
      success: true,
      data: { slots },
    });
  } catch (error) {
    next(error);
  }
};

// POST /organizations/:organizationId/bookings
// This route is protected by authenticate middleware.
export const createPublicBooking = async (req, res, next) => {
  try {
    const organization = await getOrganization(req.params.organizationId);

    const { serviceId, staffId, startAt, timezone, customerNotes } =
      req.body;

    if (!serviceId || !staffId || !startAt) {
      throw sendError("serviceId, staffId, and startAt are required.");
    }

    await getActiveService(organization._id, serviceId);

    if (!validObjectId(staffId)) {
      throw sendError("Invalid staff ID.");
    }

    const staffExists = await Staff.exists({
      _id: staffId,
      organization: organization._id,
      status: "ACTIVE",
    });

    if (!staffExists) {
      throw sendError("Staff member not found or unavailable.", 404);
    }

    const booking = await createBooking(
      organization._id,
      req.user.id,
      {
        serviceId,
        staffId,
        startAt,
        timezone: timezone || organization.timezone,
        customerNotes: customerNotes || "",
      }
    );

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};
