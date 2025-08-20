// src/routes/admin.routes.ts
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import {
  saveMessageController,
  getMessagesController,
  getChatListController,
} from "controllers/chat/chatbox.controller";
const router = express.Router();
const chatRoutes = (app: Express) => {
  // Gắn middleware yêu cầu phải là admin
  router.use(authjwt([ACCOUNT_ROLE.BACSI, ACCOUNT_ROLE.KHACHHANG]));

  // Các route dưới đây chỉ gọi được nếu token hợp lệ và role là ADMIN
  router.post("/save-message", saveMessageController);
  router.get("/messages/:doctorId/:patientId", getMessagesController);
  router.post("/chat-list", getChatListController);
  //Mount vào app
  app.use("/api/chatbox", router);
};

export default chatRoutes;
