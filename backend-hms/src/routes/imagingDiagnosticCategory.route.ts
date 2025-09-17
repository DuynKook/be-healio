import { Router, Express } from "express";
import {
  getAllCategories,
  postCreateCategory,
  putUpdateCategory,
  deleteCategory,
  search,
} from "controllers/imagingDiagnosticCategory/imagingDiagnosticCategory.controller";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = Router();

const imagingDiagnosticCategoryRoutes = (app: Express) => {
  // Public routes
  router.get("/get-all-category", getAllCategories);
  router.get("/search", search);

  //
  router.use(
    authjwt([
      ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH,
      ACCOUNT_ROLE.BACSI,
      ACCOUNT_ROLE.TRUONGKHOA,
      ACCOUNT_ROLE.KETOAN,
    ])
  );

  router.post("/create", postCreateCategory);
  router.put("/update/:id", putUpdateCategory);
  router.delete("/delete/:id", deleteCategory);

  app.use("/api/imagingDiagnosticCategory", router);
};

export default imagingDiagnosticCategoryRoutes;
