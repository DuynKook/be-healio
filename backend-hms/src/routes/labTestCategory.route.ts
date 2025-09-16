import { Router, Express } from "express";
import {
  getAllCategories,
  postCreateCategory,
  putUpdateCategory,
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
  router.get("/", getAllCategories);
  router.post("/", postCreateCategory);
  router.put("/:id", putUpdateCategory);

  app.use("/api/labTestCategory", router);
};

export default labTestCategoryRoutes;
