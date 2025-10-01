import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import {
  saveMessageController,
  getMessagesController,
} from "controllers/chat/chatbox.controller";
import { ACCOUNT_ROLE } from "config/constants";

const router = express.Router();

const chatRoutes = (app: Express) => {
  // Middleware: chỉ cần đăng nhập là dùng được chat

  router.use(
    authjwt([
      ACCOUNT_ROLE.BACSI,
      ACCOUNT_ROLE.TRUONGKHOA,
      ACCOUNT_ROLE.KHACHHANG,
      ACCOUNT_ROLE.KETOAN,
      ACCOUNT_ROLE.QUANLYNHANSU,
      ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH,
      ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM,
      ACCOUNT_ROLE.NHANVIENNHATHUOC,
      ACCOUNT_ROLE.ADMIN,
    ])
  );

  // Lấy tin nhắn theo conversationId
  router.get("/messages/:conversationId", getMessagesController);

  // Lưu tin nhắn
  router.post("/message", saveMessageController);

  app.use("/api/chatbox", router);
};

export default chatRoutes;
