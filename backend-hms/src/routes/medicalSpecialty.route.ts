import express, { Express } from "express";
import { 
    getAllSpecialty,
    getSpecialtyById,
    postCreateSpecialty,
    putUpdateSpecialty,
    deleteSpecialty
} from "controllers/medicalSpecialty/medicalSpecialty.controller";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = express.Router();

const medicalSpecialtyRoutes = (app: Express) => {
  //public
  router.get("/get-all-specialty", getAllSpecialty);
  router.get("/get-specialty-by-id/:id", getSpecialtyById);

  //Gắn middleware yêu cầu phải là QUANLYNHANSU
  router.use(authjwt([ACCOUNT_ROLE.QUANLYNHANSU]));
  router.post("/create-specialty", postCreateSpecialty);
  router.put("/update-specialty/:id", putUpdateSpecialty);
  router.delete("/delete-specialty/:id", deleteSpecialty);

  app.use("/api/medical-specialty", router);
};

export default medicalSpecialtyRoutes;
