import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { getAllShifts } from "controllers/shift/shift.controller";

const router = express.Router();

const shiftRoutes = (app: Express) => {
  router.use(authjwt());

  // Lấy danh sách ca trực
  router.get("/", getAllShifts);

  // Mount vào app
  app.use("/api/shifts", router);
};

export default shiftRoutes;
