// src/routes/web.routes.ts
import { Express } from "express";
import userRoutes from "./user.routes";
import adminRoutes from "./admin.routes";
import doctorRoutes from "./doctor.routes";
import patientRoutes from "./patient.routes";
import uploadRoutes from "./file.upload.routes";
import publicRoutes from "./public.routes";
import vnpayRoutes from "./payment.routes";
import mailRoutes from "./email.routes";
import chatRoutes from "./chatbox.routes";
import truongKhoaRoutes from "./truongkhoa.routes";
import ktvxetnghiemRoutes from "./ktvxetnghiem.routes";
import keToanRoutes from "./ketoan.routes";
import nhanVienNhaThuocRoutes from "./nhanviennhathuoc.routes";
import ktvchandoanhinhanhRoutes from "./ktvchandoanhinhanh.routes";
import quanLyNhanSuRoutes from "./quanlynhansu.routes";
import ChatbotRoutes from "./ai.gemini.routes";

const webRoutes = (app: Express) => {
  userRoutes(app);
  adminRoutes(app);
  doctorRoutes(app);
  patientRoutes(app);
  uploadRoutes(app);
  publicRoutes(app);
  vnpayRoutes(app);
  mailRoutes(app);
  chatRoutes(app);
  truongKhoaRoutes(app);
  ktvxetnghiemRoutes(app);
  keToanRoutes(app);
  nhanVienNhaThuocRoutes(app);
  ktvchandoanhinhanhRoutes(app);
  quanLyNhanSuRoutes(app);
  ChatbotRoutes(app);
  
};

export default webRoutes;
