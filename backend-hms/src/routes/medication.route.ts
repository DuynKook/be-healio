import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import {
  getReplacementSuggestions,
  getListMedication,
} from "controllers/medication/medication.controller";
import { ACCOUNT_ROLE } from "config/constants";

const router = express.Router();

const medicationRoutes = (app: Express) => {
  // Nếu muốn tất cả roles đều được xem thuốc, thì để authjwt() không truyền role
  router.use(
    authjwt([
      ACCOUNT_ROLE.ADMIN,
      ACCOUNT_ROLE.BACSI,
      ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH,
      ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM,
      ACCOUNT_ROLE.TRUONGKHOA,
      ACCOUNT_ROLE.KETOAN,
      ACCOUNT_ROLE.NHANVIENNHATHUOC,
    ])
  );

  // Danh sách thuốc
  router.get("/", getListMedication);

  // Gợi ý thay thế theo thành phần
  router.get("/suggestions", getReplacementSuggestions);

  app.use("/api/medications", router);
};
export default medicationRoutes;
