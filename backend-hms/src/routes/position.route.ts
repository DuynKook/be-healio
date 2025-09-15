import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import {
  getAllPositions,
  createPosition,
  updatePosition,
  deletePosition,
} from "controllers/position/position.controller";

const router = express.Router();

const positionRoutes = (app: Express) => {
  router.use(authjwt([ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.QUANLYNHANSU, ACCOUNT_ROLE.TRUONGKHOA, ACCOUNT_ROLE.KETOAN])); 
  // CRUD Position
  router.get("/", getAllPositions); // Lấy danh sách chức vụ
  router.post("/", createPosition); // Tạo mới chức vụ
  router.put("/:id", updatePosition); // Cập nhật chức vụ theo id
  router.delete("/:id", deletePosition); // Xóa (hoặc deactivate) chức vụ

  // Mount router vào app
  app.use("/api/positions", router);
};

export default positionRoutes;
