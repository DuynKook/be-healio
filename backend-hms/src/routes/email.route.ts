// src/routes/patient.routes.ts
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants"; // Import ACCOUNT_ROLE nếu cần
import {
  sendCancellationEmail,
  sendEmail,
  sendEmailExaminationResult,
  sendEmailLichKham,
} from "controllers/email/email.controller";

const router = express.Router();

const mailRoutes = (app: Express) => {
  router.use(
    authjwt([
      ACCOUNT_ROLE.ADMIN,
      ACCOUNT_ROLE.BACSI,
      ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH,
      ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM,
      ACCOUNT_ROLE.TRUONGKHOA,
      ACCOUNT_ROLE.KETOAN,
      ACCOUNT_ROLE.NHANVIENNHATHUOC,
    ])
  );
  router.post("/confirm-appointment", sendEmailLichKham);
  router.post("/cancel-appointment", sendCancellationEmail);
  router.post("/send-schedule", sendEmail);
  router.post("/send-examination-result", sendEmailExaminationResult);
  app.use("/api/email", router);
};

export default mailRoutes;
