import { Request, Response } from "express";
import {
  findAllImagingDiagnosticForms,
  findImagingDiagnosticFormsByMedicalExaminationId,
  createImagingDiagnosticForm,
  updateImagingDiagnosticForm,
  updateImagingDiagnosticFormStatus,
  deleteImagingDiagnosticForm,
  updateImagingDiagnosticPaymentStatus,
} from "services/imagingDiagnosticForm/imagingDiagnosticForm.service";

const getAllImagingDiagnosticForms = async (req: Request, res: Response) => {
  try {
    const forms = await findAllImagingDiagnosticForms();
    res.status(200).json({ success: true, data: forms });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getImagingDiagnosticFormsByMedicalExaminationId = async (
  req: Request,
  res: Response
) => {
  try {
    const forms = await findImagingDiagnosticFormsByMedicalExaminationId(
      req.params.medicalExaminationId
    );
    res.json(forms);
  } catch (err) {
    res
      .status(500)
      .json({
        message: "Error fetching forms by medicalExaminationId",
        error: err,
      });
  }
};


const putUpdateImagingDiagnosticForm = async (req: Request, res: Response) => {
  try {
    const formId = req.params.id;
    const { formItemsResults, facilityId, equipmentId } = req.body;
    const userId = (req as any).user._id;
    if (!userId) {
      return res
        .status(401)
        .json({ message: "Không xác định được người nhập kết quả" });
    }
    const form = await updateImagingDiagnosticForm(
      formId,
      formItemsResults,
      userId,
      facilityId,
      equipmentId
    );
    if (!form)
      return res.status(404).json({ success: false, message: "Không tồn tại" });
    res.json({ success: true, data: form });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const putUpdateImagingDiagnosticFormStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const form = await updateImagingDiagnosticFormStatus(
      req.params.id,
      req.body.status
    );
    res.json({ success: true, data: form });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteImagingDiagnosticFormController = async (
  req: Request,
  res: Response
) => {
  try {
    const form = await deleteImagingDiagnosticForm(req.params.id);
    if (!form)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy phiếu" });
    res.json({ success: true, message: "Đã hủy phiếu", data: form });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const putUpdateImagingDiagnosticFormPaymentStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const form = await updateImagingDiagnosticPaymentStatus(
      req.params.id,
      req.body.status
    );
    res.json({ success: true, data: form });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export {
  getAllImagingDiagnosticForms,
  getImagingDiagnosticFormsByMedicalExaminationId,
  putUpdateImagingDiagnosticForm,
  putUpdateImagingDiagnosticFormStatus,
  deleteImagingDiagnosticFormController,
  putUpdateImagingDiagnosticFormPaymentStatus
};
