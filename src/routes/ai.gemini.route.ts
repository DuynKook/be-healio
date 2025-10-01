// routes/chatRoutes.ts
import {
  getChatHistory,
  handleChat,
} from "controllers/gemini/ai.gemini.controller";
import express, { Express } from "express";

const router = express.Router();
const chatbotRoutes = (app: Express) => {
  router.post("/chat", handleChat);
  router.get("/history/:userId", getChatHistory);
  //Mount vào app
  app.use("/api/chatbot", router);
};

export default chatbotRoutes;
