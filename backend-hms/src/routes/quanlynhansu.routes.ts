// src/routes/admin.routes.ts
import {
  getAllDoctors,
  getDepartment,
  getPosition,
  postCreateDepartment,
  postCreatePosition,
  putUpdateDepartment,
  putUpdatePosition,
  getNhanSu,
  postCreateNhanSu,
  putUpdateNhanSu, 
  updateTrangThaiNhanSu,
  deleteDepartmentController, 
  deletePositionController,
  getVaiTro, 
  postCreateVaiTro, 
  putUpdateVaiTro, 
  deleteVaiTro,
  getSearchUser, 
  getPatientProfiles,
  getAllLichHen,
} from "controllers/quanlynhansu/quanlynhansu.controller";
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = express.Router();
const quanLyNhanSuRoutes = (app: Express) => {
  // Gắn middleware yêu cầu phải là QUANLYNHANSU
  router.use(authjwt([ACCOUNT_ROLE.QUANLYNHANSU]));

  // Các route dưới đây chỉ gọi được nếu token hợp lệ và role là QUANLYNHANSU
  router.get("/get-all-departments", getDepartment);
  router.post("/create-department", postCreateDepartment);
  router.put("/update-department/:id", putUpdateDepartment);
  router.delete("/delete-department/:id", deleteDepartmentController);
  router.get("/get-all-positions", getPosition);
  router.post("/create-position", postCreatePosition);
  router.put("/update-position/:id", putUpdatePosition);
  router.delete("/delete-position/:id", deletePositionController);
  router.get('/get-all-roles', getVaiTro);
  router.post("/create-role", postCreateVaiTro);
  router.put("/update-role/:id", putUpdateVaiTro);
  router.delete("/delete-role/:id", deleteVaiTro);
  router.get("/get-all-doctors", getAllDoctors);
  router.get("/get-all-user", getNhanSu);
  router.post("/create-user", postCreateNhanSu);
  router.put("/update-user/:id", putUpdateNhanSu);
  router.delete("/update-trang-thai-nhan-su/:id", updateTrangThaiNhanSu);
  router.get("/search-user", getSearchUser);
  router.get("/get-all-benh-nhan", getPatientProfiles);
  router.get("/get-all-lich-hen", getAllLichHen);
  //Mount vào app
  app.use("/api/quanlynhansu", router);
};

export default quanLyNhanSuRoutes;
