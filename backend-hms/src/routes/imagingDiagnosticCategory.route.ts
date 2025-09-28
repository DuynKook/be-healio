import { Router, Express } from "express";
import {
  deleteImagingCategory,
  getAllImagingCategories,
  postCreateImagingCategory,
  putUpdateImagingCategory,
  searchImagingCategories,
} from "controllers/imagingDiagnosticCategory/imagingDiagnosticCategory.controller";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = Router();

const imagingDiagnosticCategoryRoutes = (app: Express) => {
  // Public routes
  router.get("/get-all-category", getAllImagingCategories);
  router.get("/search", searchImagingCategories);

  //
  router.use(
    authjwt([
      ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH,
      ACCOUNT_ROLE.BACSI,
      ACCOUNT_ROLE.TRUONGKHOA,
      ACCOUNT_ROLE.KETOAN,
    ])
  );

  router.post("/create", postCreateImagingCategory);
  router.put("/update/:id", putUpdateImagingCategory);
  router.delete("/delete/:id", deleteImagingCategory);

  app.use("/api/imagingDiagnosticCategory", router);
};

export default imagingDiagnosticCategoryRoutes;
