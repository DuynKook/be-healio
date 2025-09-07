import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import {
  getPendingPrescriptions,
  getPrescriptionDetail,
  confirmDispensePrescription,
  getReplacementSuggestions,
} from "controllers/nhanviennhathuoc/nvnhathuoc.controller";

const router = express.Router();

const nhanVienNhaThuocRoutes = (app: Express) => {
  // Chỉ cho phép nhân viên nhà thuốc
  router.use(authjwt([ACCOUNT_ROLE.NHANVIENNHATHUOC]));

  // Danh sách đơn thuốc chờ phát
  router.get("/prescriptions/pending", getPendingPrescriptions);

  // Chi tiết đơn thuốc theo ID
  router.get("/prescriptions/:id", getPrescriptionDetail);

  // Xác nhận phát thuốc
  router.post("/prescriptions/dispense", confirmDispensePrescription);

  // Gợi ý thuốc thay thế khi thiếu
  router.get("/prescriptions/suggest", getReplacementSuggestions);

  // Mount router
  app.use("/api/nhanviennhathuoc", router);
};

export default nhanVienNhaThuocRoutes;
