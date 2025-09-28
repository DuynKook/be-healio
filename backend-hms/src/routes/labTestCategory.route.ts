import { Router, Express } from "express";
import {
  getAllLabTestCategories,
  postCreateLabTestCategory,
  putUpdateLabTestCategory,
} from "controllers/labTestCategory/labTestCategory.controller";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = Router();

const labTestCategoryRoutes = (app: Express) => {
  router.use(
    authjwt([
      ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM,
      ACCOUNT_ROLE.KETOAN,
      ACCOUNT_ROLE.TRUONGKHOA,
      ACCOUNT_ROLE.BACSI,
    ])
  );
  router.get("/", getAllLabTestCategories);
  router.post("/", postCreateLabTestCategory);
  router.put("/:id", putUpdateLabTestCategory);

  app.use("/api/labTestCategory", router);
};

export default labTestCategoryRoutes;
