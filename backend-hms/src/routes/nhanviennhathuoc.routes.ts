import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
const router = express.Router();

const nhanVienNhaThuocRoutes = (app: Express) => {
  router.use(authjwt([ACCOUNT_ROLE.NHANVIENNHATHUOC]));

  app.use("/api/nhanviennhathuoc", router);
};

export default nhanVienNhaThuocRoutes;
