import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import {
  getReplacementSuggestions,
  getListMedication,
} from "controllers/medication/medication.controller";

const router = express.Router();

const medicationRoutes = (app: Express) => {
  // Nếu muốn tất cả roles đều được xem thuốc, thì để authjwt() không truyền role
  router.use(authjwt());

  // Danh sách thuốc
  router.get("/", getListMedication);

  // Gợi ý thay thế theo thành phần
  router.get("/suggestions", getReplacementSuggestions);

  app.use("/api/medications", router);
};
export default medicationRoutes;
