// src/routes/article.routes.ts
import { Router } from "express";
import { 
    getAllArticles,
    postCreateArticle,
    putUpdateArticle,
    putUpdateStatusArticle
} from "controllers/article/article.controller";
import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = express.Router();

const articleRoutes = (app: Express) => {
  // Public
  router.get("/get-all-articles", getAllArticles);

  // Các role có thể tạo & update
  const CREATOR_ROLES = [
    ACCOUNT_ROLE.BACSI,
    ACCOUNT_ROLE.TRUONGKHOA,
    ACCOUNT_ROLE.KETOAN,
    ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH,
    ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM,
    ACCOUNT_ROLE.NHANVIENNHATHUOC,
    ACCOUNT_ROLE.ADMIN,
    ACCOUNT_ROLE.QUANLYNHANSU,
  ];

  router.post("/create-article", authjwt(CREATOR_ROLES), postCreateArticle);
  router.put("/update-article/:id", authjwt(CREATOR_ROLES), putUpdateArticle);

  // Chỉ admin mới được duyệt & xóa
  router.patch("/update-status-article/:id/status", authjwt([ACCOUNT_ROLE.ADMIN]), putUpdateStatusArticle);


  app.use("/api/article", router);
};

export default articleRoutes;
