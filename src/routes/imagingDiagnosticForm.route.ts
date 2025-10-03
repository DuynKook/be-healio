import { Router, Express } from "express";
import {
  getAllImagingDiagnosticForms,
  getImagingDiagnosticFormsByMedicalExaminationId,
  // postCreateImagingDiagnosticForm,
  putUpdateImagingDiagnosticForm,
  putUpdateImagingDiagnosticFormStatus,
  putUpdateImagingDiagnosticFormPaymentStatus,
} from "controllers/imagingDiagnosticForm/imagingDiagnosticForm.controller";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";

const router = Router();

const imagingDiagnosticFormRoutes = (app: Express) => {
  router.get(
    "/get-imagingDiagnosticForm/:medicalExaminationId",
    authjwt([
      ACCOUNT_ROLE.KHACHHANG,
      ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH,
      ACCOUNT_ROLE.BACSI,
      ACCOUNT_ROLE.KETOAN,
    ]),
    getImagingDiagnosticFormsByMedicalExaminationId
  );
  // ---- Kỹ thuật viên chẩn đoán hình ảnh
  router.use(
    authjwt([ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH, ACCOUNT_ROLE.KETOAN])
  );

  router.get("/get-all-imagingDiagnosticForm", getAllImagingDiagnosticForms);
  // router.post("/create-imagingDiagnosticForm", postCreateImagingDiagnosticForm);
  router.put(
    "/update-imagingDiagnosticForm/:id",
    putUpdateImagingDiagnosticForm
  );
  router.put(
    "/update-imagingDiagnosticForm-status/:id/status",
    putUpdateImagingDiagnosticFormStatus
  );

  router.put("/update-imagingDiagnosticForm-payment-status/:id/status", putUpdateImagingDiagnosticFormPaymentStatus);
  app.use("/api/imaging-form", router);
};

export default imagingDiagnosticFormRoutes;
