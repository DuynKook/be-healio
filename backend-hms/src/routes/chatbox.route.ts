import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import {
  saveMessageController,
  getMessagesController,
  getChatListController,
} from "controllers/chat/chatbox.controller";

const router = express.Router();

const chatRoutes = (app: Express) => {
  // Middleware: chỉ cần đăng nhập là dùng được chat
  router.use(authjwt());

  // Lưu tin nhắn
  router.post("/save-message", saveMessageController);

  // Lấy toàn bộ tin nhắn giữa hai user 
  router.get("/messages/:userId1/:userId2", getMessagesController);

  // Lấy danh sách chat của user hiện tại
  router.get("/chat-list", getChatListController);

  // Mount vào app
  app.use("/api/chatbox", router);
};

export default chatRoutes;
