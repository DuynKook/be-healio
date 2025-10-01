// import "module-alias/register";
import express from "express";
import http from "http";
import { Server } from "socket.io";
import "dotenv/config";
import cors from "cors";
import connection from "./config/connect.mongo";
import path from "path";
import webRoutes from "./routes/web";
import fileUpload from "express-fileupload";
import initSocket from "./socket";

// import {
//   seedVaiTro,
//   seedChuVu,
//   seedDepartment,
//   seedTopics,
//   seedMultipleUsers,
//   seedMultiplePatientProfiles,
//   seedMedicalExamination,
//   seedMedication,
//   seedPrescription,
//   seedWorkSchedule,
//   seedAdditionalUsers,
//   seedPriceList,
//   seedArticles,
// } from "./seed";

import { seedShifts } from "./seed";

// Models
import "models/Users";
import "models/Roles";
import "models/Position";
import "models/MedicalSpecialty";
import "models/ArticleTopic";
import "models/PatientProfile";
import "models/MedicalExaminations";
import "models/Medication";
import "models/Prescription";
import "models/PrescriptionItem";
import "models/WorkSchedules";
import "models/Payments";
import "models/Article";
import "models/LabTestCategory";
import "models/ImagingDiagnosticCategory";

import TimeSlot from "./models/TimeSlot";
import MedicalExamination from "./models/MedicalExaminations";

import { cancelUnpaidAppointments } from "./cron/cancel.appointment";
import { updateWorkScheduleStatus } from "./cron/updateWorkScheduleStatus";
// import { seedData } from "./seed_copy";

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 8080;

// Tích hợp Socket.IO (chỉ tạo 1 lần)
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});
// Khởi tạo logic socket từ file socket/index.ts
initSocket(io);

// Middleware
app.use(fileUpload());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use("/public", express.static(path.join(process.cwd(), "public")));

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Routes
webRoutes(app);
app.get("/", (_req, res) => {
  res.send("Server is running!");
});

connection().then(async () => {
  // await seedData();
  cancelUnpaidAppointments();
  console.log("cancelunpaidAppointments initialized");
  updateWorkScheduleStatus();
  console.log("updateWorkScheduleStatus initialized");
  server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
});
