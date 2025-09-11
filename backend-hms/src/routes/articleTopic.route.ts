// src/routes/article.routes.ts
import { Router } from "express";
import { 
  getAllTopics,
  postCreateTopic,
  putUpdateTopic,
  deleteTopic
} from "controllers/articleTopic/articleTopic.controller";
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = express.Router();

const articleTopicRoutes = (app: Express) => {
  // Public
  router.get("/get-all-topics", getAllTopics);

  router.use(authjwt([ACCOUNT_ROLE.ADMIN]));

  router.post("/create-topic", postCreateTopic);
  router.put("/update-topic/:id", putUpdateTopic);

  // Chỉ admin mới được duyệt & xóa
  router.patch("/delete-topic/:id/status", deleteTopic);


  app.use("/api/articleTopic", router);
};

export default articleTopicRoutes;
