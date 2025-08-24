// src/routes/patient.routes.ts
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants"; // Import ACCOUNT_ROLE nếu cần
import {
  getAllDoctors,
  postCreateMedicalExamination,
  putUpdatePaymentStatus,
  getProfilePatientById,
  getMedicalExaminationsByPatient,
  putUpdatePatientProfile,
  postCreatePatientProfile,
  getProfilePatientByUserID,
  getMedicalExaminationById,
  getAvailableDates,
  getAvailableTimeSlots,
  putUpdateExamination,
  putCancelMedicalExamination,
  getTestsByMedicalExaminationController,
} from "controllers/patient/patient.controller";
import { getWorkScheduleByDates } from "controllers/doctor/doctor.controller";

const router = express.Router();

const patientRoutes = (app: Express) => {
  router.get("/get-all-doctors", getAllDoctors);
  router.use(
    authjwt([ACCOUNT_ROLE.KHACHHANG, ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.ADMIN])
  );
  router.post("/create-medical-examination", postCreateMedicalExamination);
  router.put("/update-medical-examination/:id", putUpdateExamination);
  router.put("/cancel-medical-examination/:id", putCancelMedicalExamination);
  router.put("/update-payment-status", putUpdatePaymentStatus);
  // router.get("/get-patient-profiles/:patientId", getPatientProfiles);
  router.get(
    "/get-medical-examination/:patientId",
    getMedicalExaminationsByPatient
  );
  router.get("/get-medical-examination-by-id/:id", getMedicalExaminationById);
  router.get("/get-profile-patient/:id", getProfilePatientById);
  router.get(
    "/get-profile-patient-by-user/:patientId",
    getProfilePatientByUserID
  );
  router.put("/update-profile-patient", putUpdatePatientProfile);
  router.post("/create-profile-patient", postCreatePatientProfile);
  router.get("/view-work-schedule/:doctorId/:date", getWorkScheduleByDates);
  router.get("/available-dates", getAvailableDates);
  router.get("/available-slots", getAvailableTimeSlots);
  router.get("/lay-phieu-xet-nghiem", getTestsByMedicalExaminationController);

  app.use("/api/patient", router);
};

export default patientRoutes;
