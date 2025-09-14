// src/routes/web.routes.ts
import { Express } from "express";
import userRoutes from "./user.route";
import uploadRoutes from "./file.upload.route";
import mailRoutes from "./email.route";
import chatRoutes from "./chatbox.route";
import chatbotRoutes from "./ai.gemini.route";
import timeSlotRoutes from "./timeSlot.route";
import searchRoutes from "./search.route";
import shiftRoutes from "./shift.route";
import workScheduleRoutes from "./workSchedule.route";
import medicationRoutes from "./medication.route";
import prescriptionRoutes from "./prescription.route";
import positionRoutes from "./position.route";
import roleRoutes from "./role.route";
import priceListRoutes from "./priceList.route";
import patientProfileRoutes from "./patientProfile.route";
import paymentRoutes from "./payment.route";
import authRoutes from "./auth.route";
import facilityRoutes from "./facility.route";
import medicalEquipmentRoutes from "./medicalEquipment.route";
import medicalExaminationRoutes from "./medicalExamination.route";
import medicalSpecialtyRoutes from "./medicalSpecialty.route";

const webRoutes = (app: Express) => {
  authRoutes(app);
  mailRoutes(app);
  chatRoutes(app);
  chatbotRoutes(app);
  uploadRoutes(app);
  searchRoutes(app);
  userRoutes(app);
  roleRoutes(app);
  timeSlotRoutes(app);
  shiftRoutes(app);
  workScheduleRoutes(app);
  medicationRoutes(app);
  prescriptionRoutes(app);
  positionRoutes(app);
  priceListRoutes(app);
  patientProfileRoutes(app);
  facilityRoutes(app);
  medicalEquipmentRoutes(app);
  medicalExaminationRoutes(app);
  medicalSpecialtyRoutes(app);
  paymentRoutes(app);
};

export default webRoutes;
