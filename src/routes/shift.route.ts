import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { getAllShifts } from "controllers/shift/shift.controller";
import { ACCOUNT_ROLE } from "config/constants";

const router = express.Router();

const shiftRoutes = (app: Express) => {
  router.use(authjwt([ACCOUNT_ROLE.ADMIN, ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH, ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM, ACCOUNT_ROLE.TRUONGKHOA, ACCOUNT_ROLE.KHACHHANG]));

  // Lấy danh sách ca trực
  router.get("/", getAllShifts);

  // Mount vào app
  app.use("/api/shifts", router);
};

export default shiftRoutes;
