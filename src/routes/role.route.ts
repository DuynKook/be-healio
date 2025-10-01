import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

import {
  getAllRoles,
  postCreateRole,
  putUpdateRole,
  deleteRole,
  getSearchRole
} from "controllers/role/role.controller";

const router = express.Router();

const roleRoutes = (app: Express) => {
  router.use(authjwt([ACCOUNT_ROLE.ADMIN, ACCOUNT_ROLE.QUANLYNHANSU]));

  router.get("/", getAllRoles);
  router.post("/", postCreateRole);
  router.put("/:id", putUpdateRole);
  router.delete("/:id", deleteRole);
  router.get("/search", getSearchRole);

  app.use("/api/roles", router);
};

export default roleRoutes;
