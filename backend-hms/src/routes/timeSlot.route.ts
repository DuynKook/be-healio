import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

import { findAllTimeSlots } from "services/timeSlot/timeSlot.service";

const router = express.Router();

const timeSlotRoutes = (app: Express) => {
  router.use(
    authjwt()
  ); 

  router.get("/", findAllTimeSlots);


  app.use("/api/time-slot", router);
};

export default timeSlotRoutes;
