// src/routes/admin.routes.ts
import {
  getAllDoctors,
  getDepartment,
  getPosition,
  postCreateDepartment,
  postCreatePosition,
  putUpdateDepartment,
  putUpdatePosition,
  getAllUser,
  postUserByAdmin,
  putUpdateUserByAdmin, 
  deleteDepartmentController, 
  deletePositionController,
  getVaiTro, 
  postCreateVaiTro, 
  putUpdateVaiTro, 
  deleteVaiTro,
  getSearchUser, 
  getBaiViet, 
  postCreateBaiViet, 
  putUpdateBaiViet,
  updateTrangThaiNhanSu,
  updateTrangThaiXuatBan,
  getPatientProfiles,
  getArticleTopics,
  createArticleTopic,
  updateArticleTopic,
  toggleArticleTopic,
  getAllLichHen,
} from "controllers/admin/admin.controller";
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = express.Router();
const adminRoutes = (app: Express) => {
  // Gắn middleware yêu cầu phải là admin
  router.use(authjwt([ACCOUNT_ROLE.ADMIN]));

  // Các route dưới đây chỉ gọi được nếu token hợp lệ và role là ADMIN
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
  router.get('/get-all-articles', getBaiViet);
  router.post("/create-article", postCreateBaiViet);
  router.put("/update-article/:id", putUpdateBaiViet);
  router.put("/update-trang-thai-xuat-ban/:id", updateTrangThaiXuatBan);
  router.get("/get-all-doctors", getAllDoctors);
  router.get("/get-all-user", getAllUser);
  router.post("/create-user", postUserByAdmin);
  router.put("/update-user/:id", putUpdateUserByAdmin);
  router.delete("/update-trang-thai-nhan-su/:id", updateTrangThaiNhanSu);
  router.get("/search-user", getSearchUser);
  router.get("/get-all-benh-nhan", getPatientProfiles);
  router.get("/get-all-chu-de-bai-viet", getArticleTopics);
  router.post("/them-chu-de-bai-viet", createArticleTopic);
  router.put("/cap-nhat-chu-de-bai-viet/:id", updateArticleTopic);
  router.put("/cap-nhat-trang-thai-chu-de/:id", toggleArticleTopic);
  router.get("/get-all-lich-hen", getAllLichHen);
  //Mount vào app
  app.use("/api/admin", router);
};

export default adminRoutes;
