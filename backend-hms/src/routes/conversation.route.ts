import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import {
  createConversationController,
  getChatListController,
} from "controllers/conversation/conversation.controller";

const router = express.Router();

const conversationRoutes = (app: Express) => {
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

  router.post("/conversation", createConversationController);
  router.get("/chat-list", getChatListController);

  app.use("/api/chatbox", router);
};

export default conversationRoutes;
