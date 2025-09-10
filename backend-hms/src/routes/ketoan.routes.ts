import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import { getDanhSachPhieuChanDoanHinhAnh, getDanhSachPhieuKhamBenh, getDanhSachPhieuXetNghiem, postCapNhatThanhToan } from "controllers/ktvxetnghiem/ketoan/ketoan.controller";
const router = express.Router();

const keToanRoutes = (app: Express) => {
  router.use(authjwt([ACCOUNT_ROLE.KETOAN]));

  router.get("/get-danh-sach-phieu-kham-benh", getDanhSachPhieuKhamBenh);
  router.get("/get-danh-sach-phieu-xet-nghiem", getDanhSachPhieuXetNghiem);
  router.get("/get-danh-sach-phieu-chan-doan-hinh-anh", getDanhSachPhieuChanDoanHinhAnh);
  router.post("/cap-nhat-thanh-toan", postCapNhatThanhToan);
  app.use("/api/ketoan", router);
};

export default keToanRoutes;
