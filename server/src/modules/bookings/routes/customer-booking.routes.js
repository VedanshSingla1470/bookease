
import { Router } from "express";
import authenticate from "../../../middleware/authenticate.js";
import { getCustomerBookings } from "../controllers/customer-booking.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", getCustomerBookings);

export default router;
