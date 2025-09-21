import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

import {
  postAssignMonthlyWorkSchedules,
  getWeeklySchedules,
  postCopyMonthlySchedules,
  getWorkSchedulesByDoctor,
  getWorkScheduleByDate,
  postCreateOrUpdateWorkSchedule,
  getAvailableDatesController,
  getAvailableTimeSlotsController,
  putUpdateWorkSchedule,
  getMonthlySchedules,
} from "controllers/workSchedule/workSchedule.controller";

const router = express.Router();

const workScheduleRoutes = (app: Express) => {
  // ========== PUBLIC ==========
  router.get("/doctor/:doctorId", getWorkSchedulesByDoctor);
  router.get("/doctor/:id/date/:date", getWorkScheduleByDate);
  router.get("/available-dates", getAvailableDatesController);
  router.get("/available-time-slots", getAvailableTimeSlotsController);

  // ========== PROTECTED ==========
  const authorizeRoles = authjwt([
    ACCOUNT_ROLE.BACSI,
    ACCOUNT_ROLE.QUANLYNHANSU,
    ACCOUNT_ROLE.TRUONGKHOA,
    ACCOUNT_ROLE.ADMIN,
  ]);
  router.use(authorizeRoles);

  router.post("/assign-monthly", postAssignMonthlyWorkSchedules);
  router.post("/copy-monthly", postCopyMonthlySchedules);
  router.post("/create-or-update", postCreateOrUpdateWorkSchedule);
  router.get("/weekly", getWeeklySchedules);
  router.put("/:scheduleId", putUpdateWorkSchedule);
  router.get("/monthly", getMonthlySchedules);
  app.use("/api/work-schedules", router);
};

export default workScheduleRoutes;
