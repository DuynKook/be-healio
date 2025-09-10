// src/routes/upload.routes.ts
import express, { Express } from "express";
import {
  postUploadMultipleFilesApi,
  postUploadSingleFileApi,
} from "controllers/upload/file.upload.controllers";
import authjwt from "middleware/auth.jwt";

const router = express.Router();

const uploadRoutes = (app: Express) => {
  // // Ai login cũng upload được
  // router.use(authjwt());

  // Định nghĩa các route upload
  router.post("/single", postUploadSingleFileApi);
  router.post("/multiple", postUploadMultipleFilesApi);

  // Mount router vào app
  app.use("/api/upload-file", router);
};

export default uploadRoutes;
