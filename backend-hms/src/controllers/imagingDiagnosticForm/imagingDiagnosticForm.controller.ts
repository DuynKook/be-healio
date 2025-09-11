import { Request, Response } from "express";
import { 
    findAllImagingDiagnosticForms,
    findImagingDiagnosticFormsByMedicalExaminationId,
    createImagingDiagnosticForm,
    updateImagingDiagnosticForm,
    updateImagingDiagnosticFormStatus,
    deleteImagingDiagnosticForm
} from "services/imagingDiagnosticForm/imagingDiagnosticForm.services";

const getAllImagingDiagnosticForms = async (req: Request, res: Response) => {
  try {
    const forms = await findAllImagingDiagnosticForms();
    res.status(200).json({ success: true, data: forms });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getImagingDiagnosticFormsByMedicalExaminationId = async (req: Request, res: Response) => {
  try {
    const forms = await findImagingDiagnosticFormsByMedicalExaminationId(req.params.medicalExaminationId);
    res.json(forms);
  } catch (err) {
    res.status(500).json({ message: "Error fetching forms by medicalExaminationId", error: err });
  }
};

const postCreateImagingDiagnosticForm = async (req: Request, res: Response) => {
  try {
    const form = await createImagingDiagnosticForm(req.body);
    res.status(201).json({ success: true, data: form });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const putUpdateImagingDiagnosticForm = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const form = await updateImagingDiagnosticForm(id, req.body);
    if (!form) return res.status(404).json({ success: false, message: "Không tồn tại" });
    res.json({ success: true, data: form });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const putUpdateImagingDiagnosticFormStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const form = await updateImagingDiagnosticFormStatus(id, status);
    if (!form) return res.status(404).json({ success: false, message: "Không tồn tại" });
    res.json({ success: true, data: form });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteImagingDiagnosticFormController = async (req: Request, res: Response) => {
  try {
    const form = await deleteImagingDiagnosticForm(req.params.id);
    if (!form) return res.status(404).json({ success: false, message: "Không tìm thấy phiếu" });
    res.json({ success: true, message: "Đã hủy phiếu", data: form });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export {
  getAllImagingDiagnosticForms,
  getImagingDiagnosticFormsByMedicalExaminationId,
  postCreateImagingDiagnosticForm,
  putUpdateImagingDiagnosticForm,
  putUpdateImagingDiagnosticFormStatus,
  deleteImagingDiagnosticFormController,
};
