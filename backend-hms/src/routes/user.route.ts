// src/routes/user.routes.ts
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import {
  getAllDoctors,
  getAllUsers,
  getDepartmentHeads,
  getDoctorsByDepartmentId,
  getSearchUser,
  getViewUserByID,
  postCreateStaff,
  postCreateUser,
  postDeleteUser,
  putDeactivateStaffAccount,
  putUpdatePassword,
  putUpdateStaff,
  putUpdateStaffAccount,
  putUpdateStaffStatus,
  putUpdateUser,
} from "controllers/user/user.controller";

const router = express.Router();

const userRoutes = (app: Express) => {
  router.get("/view-user/:id", getViewUserByID);
  router.get("/all-doctors", getAllDoctors);
  router.get("/doctors-by-department/:id", getDoctorsByDepartmentId);

  const authorizeUser = authjwt([
    ACCOUNT_ROLE.ADMIN,
    ACCOUNT_ROLE.BACSI,
    ACCOUNT_ROLE.KHACHHANG,
    ACCOUNT_ROLE.TRUONGKHOA,
    ACCOUNT_ROLE.QUANLYNHANSU,
    ACCOUNT_ROLE.KETOAN,
    ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH,
    ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM,
    ACCOUNT_ROLE.NHANVIENNHATHUOC,
  ]);
  router.use(authorizeUser);

  // Các route dành cho người dùng đã xác thực
  router.put("/update-user", putUpdateUser);
  router.put("/update-account", putUpdatePassword);
  router.get("/all", getAllUsers);
  router.get("/search", getSearchUser);
  router.get("/department-heads", getDepartmentHeads);

  // Admin - Quản lý tài khoản
  const authorizeAdmin = authjwt([ACCOUNT_ROLE.ADMIN]);
  router.use("/admin", authorizeAdmin);

  router.post("/admin/create-user", postCreateUser);
  router.put("/admin/update-account/:id", putUpdateStaffAccount);
  router.put("/admin/deactivate-account/:id", putDeactivateStaffAccount);
  router.delete("/admin/delete-user/:id", postDeleteUser);

  // HRM - Quản lý nhân sự
  const authorizeHR = authjwt([ACCOUNT_ROLE.QUANLYNHANSU, ACCOUNT_ROLE.ADMIN]);
  router.use("/staff", authorizeHR);

  router.post("/staff/create", postCreateStaff);
  router.put("/staff/update/:id", putUpdateStaff);
  router.put("/staff/update-status/:id", putUpdateStaffStatus);

  app.use("/api/user", router);
};

export default userRoutes;
