import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import { 
    getAllEquipments,
    postCreateEquipment,
    putUpdateEquipment,
    deleteEquipment
} from "controllers/medicalEquipment/medicalEquipment.controller";

const router = express.Router();

const medicalEquipmentRoutes = (app: Express) => {
  router.use(authjwt([ACCOUNT_ROLE.TRUONGKHOA, ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH, ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM]));

  router.get("/get-all-equipments", getAllEquipments);
  router.post("/create-equipment", postCreateEquipment);
  router.put("/update-equipment/:id", putUpdateEquipment);
  router.delete("/delete-equipment/:id", deleteEquipment);

  app.use("/api/medicalEquipment", router);
};

export default medicalEquipmentRoutes;
