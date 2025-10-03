import { Router, Express } from "express";
import {
  getAllLaboratoryTestRecords,
  getLaboratoryTestRecordByMedicalExamination,
  putUpdateLaboratoryTestRecordPaymentStatus,
  putUpdateRecord,
  putUpdateRecordStatus,
} from "controllers/laboratoryTestRecord/laboratoryTestRecord.controller";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = Router();

const laboratoryTestRecordRoutes = (app: Express) => {
  router.get(
    "/get-laboratoryTestRecord/:id",
    authjwt([
      ACCOUNT_ROLE.KHACHHANG,
      ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM,
      ACCOUNT_ROLE.BACSI,
      ACCOUNT_ROLE.KETOAN,
    ]),
    getLaboratoryTestRecordByMedicalExamination
  );

  router.use(authjwt([ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM, ACCOUNT_ROLE.KETOAN]));

  router.get("/get-all-laboratoryTestRecord", getAllLaboratoryTestRecords);
  // router.post("/create-laboratoryTestRecord", postCreateRecord);
  router.put("/update-laboratoryTestRecord/:id", putUpdateRecord);

  router.put(
    "/update-laboratoryTestRecord-payment-status/:id/status",
    putUpdateLaboratoryTestRecordPaymentStatus
  );

  router.put(
    "/update-laboratoryTestRecord-status/:id/status",
    putUpdateRecordStatus
  );

  app.use("/api/laboratoryTestRecord", router);
};

export default laboratoryTestRecordRoutes;
