// routes/chatRoutes.ts
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { handleChat, getChatHistory } from "controllers/gemini/ai.gemini.controller";

const router = express.Router();
const ChatbotRoutes = (app: Express) => {
    router.post("/chat", handleChat);
    router.get("/history/:userId", getChatHistory);
  //Mount vào app
  app.use("/api/chatbot", router);
};


export default ChatbotRoutes;
