import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import {
  getPendingPrescriptions,
  getPrescriptionById,
  updateDispensePrescription,
  getPrescriptions,
} from "controllers/prescription/prescription.controller";

const router = express.Router();

const prescriptionRoutes = (app: Express) => {
  router.use(
    authjwt([
      ACCOUNT_ROLE.BACSI,
      ACCOUNT_ROLE.NHANVIENNHATHUOC,
      ACCOUNT_ROLE.KETOAN,
      ACCOUNT_ROLE.TRUONGKHOA,
    ])
  );

  // Lấy tất cả đơn thuốc
  router.get("/", getPrescriptions);

  // Lấy danh sách đơn thuốc chờ phát
  router.get("/pending", getPendingPrescriptions);

  // Lấy chi tiết đơn thuốc theo id
  router.get("/:id", getPrescriptionById);

  // Phát thuốc
  router.put("/dispense", updateDispensePrescription);

  // Mount vào app
  app.use("/api/prescriptions", router);
};

export default prescriptionRoutes;
