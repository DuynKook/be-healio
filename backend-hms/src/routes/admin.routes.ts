// src/routes/admin.routes.ts
import {
  getAllDoctors,
  getAllUser,
  postCreateUser,
  putCapNhatTaiKhoan,
  getVaiTro,
  postCreateVaiTro,
  putUpdateVaiTro,
  deleteVaiTro,
  getSearchUser, 
  getBaiViet, 
  postCreateBaiViet, 
  putUpdateBaiViet,
  updateTrangThaiTaiKhoan,
  updateTrangThaiXuatBan,
  getArticleTopics,
  createArticleTopic,
  updateArticleTopic,
  toggleArticleTopic,
} from "controllers/admin/admin.controller";
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = express.Router();
const adminRoutes = (app: Express) => {
  // Gắn middleware yêu cầu phải là admin
  router.use(authjwt([ACCOUNT_ROLE.ADMIN]));

  // Các route dưới đây chỉ gọi được nếu token hợp lệ và role là ADMIN
  router.get('/get-all-roles', getVaiTro);
  router.post("/create-role", postCreateVaiTro);
  router.put("/update-role/:id", putUpdateVaiTro);
  router.delete("/delete-role/:id", deleteVaiTro);
  router.get('/get-all-articles', getBaiViet);
  router.post("/create-article", postCreateBaiViet);
  router.put("/update-article/:id", putUpdateBaiViet);
  
  router.use(authjwt([ACCOUNT_ROLE.BACSI]));
  router.put("/update-trang-thai-xuat-ban/:id", updateTrangThaiXuatBan);
  router.get("/get-all-doctors", getAllDoctors);
  router.get("/get-all-user", getAllUser);
  router.post("/create-user", postCreateUser);
  router.put("/update-user/:id", putCapNhatTaiKhoan);
  router.delete("/update-trang-thai-nhan-su/:id", updateTrangThaiTaiKhoan);
  router.get("/search-user", getSearchUser);
  router.get("/get-all-chu-de-bai-viet", getArticleTopics);
  router.post("/them-chu-de-bai-viet", createArticleTopic);
  router.put("/cap-nhat-chu-de-bai-viet/:id", updateArticleTopic);
  router.put("/cap-nhat-trang-thai-chu-de/:id", toggleArticleTopic);
  //Mount vào app
  app.use("/api/admin", router);
};

export default adminRoutes;
