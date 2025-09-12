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
  postUpdateRecordPaymentStatus,
} from "controllers/medicalExamination/medicalExamination.controller";
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = express.Router();

const medicalExaminationRoutes = (app: Express) => {
  // --- bệnh nhân & bác sĩ đều được lấy phiếu theo bệnh nhân ---
  router.get(
    "/get-medical-examinations/patient/:patientId",
    authjwt([ACCOUNT_ROLE.KHACHHANG, ACCOUNT_ROLE.BACSI]),
    getMedicalExaminationsByPatient
  );

  // --- bệnh nhân ---
  router.post(
    "/create-medical-examinations",
    authjwt([ACCOUNT_ROLE.KHACHHANG]),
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
    authjwt([ACCOUNT_ROLE.KHACHHANG]),
    putUpdatePaymentStatus
  );

  // --- bác sĩ ---
  router.get(
    "/get-all-medical-examinations",
    authjwt([ACCOUNT_ROLE.BACSI]),
    getAllMedicalExaminations
  );
  router.get(
    "/get-medical-examinations/doctor/:doctorId",
    authjwt([ACCOUNT_ROLE.BACSI]),
    getMedicalExaminationsByDoctor
  );
  router.get(
    "/get-medical-examinations/:id",
    authjwt([ACCOUNT_ROLE.BACSI]),
    getMedicalExaminationById
  );
  router.put(
    "/update-medical-examination-status/:id",
    authjwt([ACCOUNT_ROLE.BACSI]),
    putUpdateMedicalExaminationStatus
  );
  router.put(
    "/update-medical-examination-result/:id",
    authjwt([ACCOUNT_ROLE.BACSI]),
    putUpdateMedicalExaminationResult
  );
  router.post(
    "/create-clinical-orders/:id",
    authjwt([ACCOUNT_ROLE.BACSI]),
    postCreateClinicalOrders
  );
  router.get(
    "/get-patient-specialty/:departmentId",
    authjwt([ACCOUNT_ROLE.BACSI]),
    getPatientBySpecialty
  );

  //kế toán cập nhật thanh toán
  router.post(
    "/update-record-payment-status",
    authjwt([ACCOUNT_ROLE.KETOAN]),
    postUpdateRecordPaymentStatus
  );
  // Gắn router vào app
  app.use("/api/medicalExamination", router);
};

export default medicalExaminationRoutes;
