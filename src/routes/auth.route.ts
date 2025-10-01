// src/routes/auth.routes.ts
import {
  checkEmailController,
  loginController,
  loginGoogleController,
  logoutController,
  registerController,
} from "controllers/auth/auth.controller";
import express, { Express } from "express";

const router = express.Router();

const authRoutes = (app: Express) => {
  // Public
  router.post("/login", loginController);
  router.post("/google-login", loginGoogleController);
  router.post("/register", registerController);
  router.post("/check-email", checkEmailController);

  // Private
  router.post("/logout", logoutController);

  app.use("/api/auth", router);
};

export default authRoutes;
