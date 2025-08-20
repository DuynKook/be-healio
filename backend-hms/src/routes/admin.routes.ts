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
  getRole,
  getSearchUserByName,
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
  router.get("/get-all-positions", getPosition);
  router.post("/create-position", postCreatePosition);
  router.put("/update-position/:id", putUpdatePosition);
  router.get("/get-all-roles", getRole);
  router.get("/get-all-doctors", getAllDoctors);
  router.get("/get-all-user", getAllUser);
  router.post("/create-user", postUserByAdmin);
  router.put("/update-user", putUpdateUserByAdmin);

  router.get("/search-user", getSearchUserByName);
  //Mount vào app
  app.use("/api/admin", router);
};

export default adminRoutes;
