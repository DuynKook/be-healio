import { Router, Express } from "express";
import {
  getAllItems,
  getItemById,
  postCreateItem,
  putUpdateItemResult,
} from "controllers/laboratoryTestItem/laboratoryTestItem.controller";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = Router();

const laboratoryTestItemRoutes = (app: Express) => {
  router.use(authjwt([ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM, ACCOUNT_ROLE.KETOAN, ACCOUNT_ROLE.TRUONGKHOA, ACCOUNT_ROLE.BACSI]));

  router.get("/", getAllItems);
  router.get("/:id", getItemById);
  router.post("/", postCreateItem);
  router.put("/:id", putUpdateItemResult);

  app.use("/api/laboratoryTestItem", router);
};

export default laboratoryTestItemRoutes;
