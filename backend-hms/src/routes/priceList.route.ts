import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import {
  getAllPriceLists,
  getPriceByDepartmentId,
} from "controllers/priceList/priceList.controller";

const router = express.Router();

const priceListRoutes = (app: Express) => {
  // router.use(authjwt());

  // Lấy tất cả bảng giá
  router.get("/", getAllPriceLists);

  // Lấy bảng giá theo khoa (departmentId)
  router.get("/:id", getPriceByDepartmentId);

  // Mount vào app
  app.use("/api/price-lists", router);
};

export default priceListRoutes;
