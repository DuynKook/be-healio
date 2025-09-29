import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";

import { ACCOUNT_ROLE } from "config/constants";
import {
  deleteMedicationCategoryController,
  getListMedicationCategory,
  postCreateMedicationCategory,
  putUpdateMedicationCategory,
} from "controllers/medicationCategory/medicationCategory.controller";

const router = express.Router();

const medicationCategoryRoutes = (app: Express) => {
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

  router.get("/", getListMedicationCategory);
  router.post("/", postCreateMedicationCategory);
  router.put("/:id", putUpdateMedicationCategory);
  router.delete("/:id", deleteMedicationCategoryController);

  app.use("/api/medication-categories", router);
};
export default medicationCategoryRoutes;
