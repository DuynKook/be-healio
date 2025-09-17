import { Router, Express } from "express";
import { 
    getAllItems,
    postCreateItem,
    putUpdateItem
} from "controllers/imagingDiagnosticItem/imagingDiagnosticItem.controller";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = Router();

const imagingDiagnosticItemRoutes = (app: Express) => {
  router.use(authjwt([ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH, ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.TRUONGKHOA, ACCOUNT_ROLE.KETOAN]));
  router.get("/get-all-item", getAllItems);
  router.post("/create", postCreateItem);
  router.put("/update/:id", putUpdateItem);

  // mount route
  app.use("/api/imagingDiagnosticItem", router);
};

export default imagingDiagnosticItemRoutes;
