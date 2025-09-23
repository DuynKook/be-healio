import {
  getAllMedicalExaminations,
  getMedicalExaminationsByDoctor,
  getMedicalExaminationById,
  getMedicalExaminationsByPatient,
  postCreateMedicalExamination,
  putUpdateExamination,
  putCancelMedicalExamination,
  putUpdatePaymentStatus,
  putUpdateMedicalExaminationStatus,
  putUpdateMedicalExaminationResult,
  postCreateClinicalOrders,
  getPatientBySpecialty,
  putUpdateRecordPaymentStatus,
} from "controllers/medicalExamination/medicalExamination.controller";
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE, ACCOUNT_TYPE } from "config/constants";

const router = express.Router();

const medicalExaminationRoutes = (app: Express) => {
  // --- bệnh nhân & bác sĩ đều được lấy phiếu theo bệnh nhân ---
  router.get(
    "/get-medical-examinations/patient/:patientId",
    authjwt([
      ACCOUNT_ROLE.KHACHHANG,
      ACCOUNT_ROLE.BACSI,
      ACCOUNT_ROLE.TRUONGKHOA,
      ACCOUNT_ROLE.KETOAN,
      ACCOUNT_ROLE.QUANLYNHANSU,
      ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH,
      ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM,
    ]),
    getMedicalExaminationsByPatient
  );

  // --- bệnh nhân ---
  router.post(
    "/create-medical-examinations",
    authjwt([ACCOUNT_ROLE.KHACHHANG, ACCOUNT_ROLE.BACSI]),
    postCreateMedicalExamination
  );
  router.put(
    "/update-medical-examinations/:id",
    authjwt([ACCOUNT_ROLE.KHACHHANG]),
    putUpdateExamination
  );
  router.put(
    "/cancel-medical-examinations/:id",
    authjwt([ACCOUNT_ROLE.KHACHHANG]),
    putCancelMedicalExamination
  );
  router.put(
    "/update-payment-status/:id",
    authjwt([ACCOUNT_ROLE.KHACHHANG,]),
    putUpdatePaymentStatus
  );

  // --- bác sĩ ---
  router.get(
    "/get-all-medical-examinations",
    authjwt([ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.TRUONGKHOA, ACCOUNT_ROLE.KETOAN]),
    getAllMedicalExaminations
  );
  router.get(
    "/get-medical-examinations/doctor/:doctorId",
    authjwt([ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.TRUONGKHOA, ACCOUNT_ROLE.KETOAN]),
    getMedicalExaminationsByDoctor
  );
  router.get(
    "/get-medical-examinations/:id",
    authjwt([ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.TRUONGKHOA]),
    getMedicalExaminationById
  );
  router.put(
    "/update-medical-examination-status/:id",
    authjwt([ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.TRUONGKHOA]),
    putUpdateMedicalExaminationStatus
  );
  router.put(
    "/update-medical-examination-result/:id",
    authjwt([ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.TRUONGKHOA]),
    putUpdateMedicalExaminationResult
  );
  router.post(
    "/create-clinical-orders",
    authjwt([ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.TRUONGKHOA]),
    postCreateClinicalOrders
  );
  router.get(
    "/get-patient-specialty/:departmentId",
    authjwt([ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.TRUONGKHOA]),
    getPatientBySpecialty
  );

  router.put(
    "/update-record-payment-status",
    authjwt([ACCOUNT_ROLE.KETOAN, ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.TRUONGKHOA]),
    putUpdateRecordPaymentStatus
  );
  // Gắn router vào app
  app.use("/api/medicalExamination", router);
};

export default medicalExaminationRoutes;
