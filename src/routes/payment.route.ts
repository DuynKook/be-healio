import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import {
  checkPaymentExists,
  handleCreatePayment,
  handleCreateVnPayUrl,
  handleCreateMomoUrl,
} from "controllers/payment/payment.controller";
const router = express.Router();

const paymentRoutes = (app: Express) => {
  router.use(authjwt([ACCOUNT_ROLE.KHACHHANG, ACCOUNT_ROLE.KETOAN]));

  router.post("/create-payment", handleCreatePayment);
  router.post("/create-url", handleCreateVnPayUrl);
  router.get("/check-payment-exist/:txnRef", checkPaymentExists);
  router.post("/create-url-momo", handleCreateMomoUrl);
  app.use("/api/payment", router);
};

export default paymentRoutes;
