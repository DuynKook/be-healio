// src/routes/patient.routes.ts
import express, { Express } from 'express';
import authjwt from 'middleware/auth.jwt';
import { ACCOUNT_ROLE } from 'config/constants'; // Import ACCOUNT_ROLE nếu cần
import { getAllDoctors, postCreateMedicalExamination, putUpdatePaymentStatus, 
  getProfilePatientByPatient, getMedicalExaminationsByPatient, putUpdatePatientProfile, postCreatePatientProfile} from 'controllers/patient/patient.controller';

const router = express.Router();

const patientRoutes = (app: Express) => {

  router.get('/get-all-doctors', getAllDoctors);
  router.use(authjwt([ACCOUNT_ROLE.PATIENT, ACCOUNT_ROLE.DOCTOR, ACCOUNT_ROLE.ADMIN])); // Gắn middleware yêu cầu phải là bệnh nhân\
  router.post("/create-medical-examination", postCreateMedicalExamination);
  router.put("/update-payment-status", putUpdatePaymentStatus);
  // router.get("/get-patient-profiles/:patientId", getPatientProfiles);
  router.get("/get-medical-examination/:patientId", getMedicalExaminationsByPatient);
  router.get("/get-profile-patient/:patientId", getProfilePatientByPatient);
  router.put("/update-profile-patient", putUpdatePatientProfile);
  router.post("/create-profile-patient", postCreatePatientProfile);
  app.use('/api/patient', router);
};

export default patientRoutes;
