import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { globalSearch } from "controllers/search/search.controller";

const router = express.Router();

const searchRoutes = (app: Express) => {
//   // Cho phép tất cả role đã đăng nhập được tìm kiếm
//   router.use(authjwt());

  // Route tìm kiếm toàn cục
  router.get("/", globalSearch);

  // Mount vào app
  app.use("/api/search", router);
};

export default searchRoutes;
