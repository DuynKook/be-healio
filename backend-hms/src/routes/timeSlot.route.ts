import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

import { getTimeSlots } from "controllers/timeSlot/timeSlot.controller";

const router = express.Router();

const timeSlotRoutes = (app: Express) => {
  router.use(
    authjwt([
      ACCOUNT_ROLE.ADMIN,
      ACCOUNT_ROLE.BACSI,
      ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH,
      ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM,
      ACCOUNT_ROLE.TRUONGKHOA,
    ])
  );

  router.get("/", getTimeSlots);

  app.use("/api/time-slot", router);
};

export default timeSlotRoutes;
