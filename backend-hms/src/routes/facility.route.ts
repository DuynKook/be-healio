import { Router, Express } from "express";
import {
  getAllFacilities,
  postCreateFacility,
  putUpdateFacility,
  deleteFacility,
} from "controllers/facility/facility.controller";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = Router();

const facilityRoutes = (app: Express) => {
  router.use(
    authjwt([
      ACCOUNT_ROLE.TRUONGKHOA,
      ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH,
      ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM,
    ])
  );

  router.get("/get-all-facilities", getAllFacilities);
  router.post("/create-facility", postCreateFacility);
  router.put("/update-facility/:id", putUpdateFacility);
  router.delete("/delete-facility/:id", deleteFacility);

  app.use("/api/facility", router);
};

export default facilityRoutes;
