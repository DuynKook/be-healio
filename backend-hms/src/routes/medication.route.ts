import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import {
  getReplacementSuggestions,
  getListMedication,
  postCreateMedication,
  putUpdateMedication,
  deleteMedicationController,
} from "controllers/medication/medication.controller";
import { ACCOUNT_ROLE } from "config/constants";

const router = express.Router();

const medicationRoutes = (app: Express) => {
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
  router.get("/suggestions", getReplacementSuggestions);
  router.post("/", postCreateMedication);
  router.put("/:id", putUpdateMedication);
  router.delete("/:id", deleteMedicationController);

  app.use("/api/medications", router);
};
export default medicationRoutes;
