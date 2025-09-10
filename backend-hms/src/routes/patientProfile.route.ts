import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import {
  updatePatientProfile,
  createPatientProfile,
  getPatientProfileById,
  getPatientProfilesByUserId,
  getAllPatientProfiles,
} from "controllers/patientProfile/patientProfile.controller";

const router = express.Router();

const patientProfileRoutes = (app: Express) => {
  // Cho phép nhiều role sử dụng hồ sơ bệnh nhân
  router.use(
    authjwt([
      ACCOUNT_ROLE.ADMIN,
      ACCOUNT_ROLE.KHACHHANG,
      ACCOUNT_ROLE.QUANLYNHANSU,
      ACCOUNT_ROLE.BACSI,
    ])
  );

  // Lấy tất cả hồ sơ bệnh nhân (chỉ quản lý nhân sự, admin mới dùng)
  router.get("/", getAllPatientProfiles);

  // Lấy tất cả hồ sơ theo userId (bệnh nhân có nhiều hồ sơ)
  router.get("/user/:patientId", getPatientProfilesByUserId);

  // Lấy chi tiết hồ sơ bệnh nhân theo id
  router.get("/:id", getPatientProfileById);

  // Tạo mới hồ sơ bệnh nhân
  router.post("/", createPatientProfile);

  // Cập nhật hồ sơ bệnh nhân
  router.put("/:id", updatePatientProfile);

  // Mount vào app
  app.use("/api/patient-profiles", router);
};

export default patientProfileRoutes;
