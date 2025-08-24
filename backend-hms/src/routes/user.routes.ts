// src/routes/user.routes.ts
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";

import {
  loginAPI,
  postLogout,
  getViewUserByID,
  putUpdateUser,
  putUpdatePassword,
  postPatientRegister,
  getInfoTruongKhoa,
  getUserList,
  loginWithGoogle,
} from "controllers/user/user.auth.controller";

import { ACCOUNT_ROLE } from "config/constants"; // Import ACCOUNT_ROLE nếu cần

const router = express.Router();

const userRoutes = (app: Express) => {
  //Route public (Không cần auth)
  router.post("/auth/login", loginAPI);
  router.get("/view-user/:id", getViewUserByID);
  router.get("/user-list", getUserList);
  router.post("/patient-register", postPatientRegister);
  router.post("/google-login", loginWithGoogle);

  const authorizeUser = authjwt([
    ACCOUNT_ROLE.ADMIN,
    ACCOUNT_ROLE.BACSI,
    ACCOUNT_ROLE.KHACHHANG,
    ACCOUNT_ROLE.TRUONGKHOA,
  ]);

  // Gắn middleware vào router (KHÔNG gắn vào app)
  router.use(authorizeUser);

  router.post("/auth/logout", postLogout);
  router.put("/update-user", putUpdateUser);
  router.put("/update-account", putUpdatePassword);
  router.get("/info-TruongKhoa", getInfoTruongKhoa);
  // router.post("/handle-create-user", fileUploadMiddleware("avatar"), postCreateUser);
  // router.post("/handle-delete-user/:id", postDeleteUser);
  // router.get("/handle-view-detail-user/:id", getViewUser);
  // router.post("/handle-update-user", postUpdateUser);

  app.use("/api/user", router);
};

export default userRoutes;
