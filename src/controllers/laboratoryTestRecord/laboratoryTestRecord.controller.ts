import { Request, Response } from "express";
import { 
    findAllLaboratoryTestRecords,
    findLaboratoryTestRecordByMedicalExamination,
    createLaboratoryTestRecord,
    updateLaboratoryTestRecord,
    updateLaboratoryTestRecordStatus,
    updateLaboratoryTestPaymentStatus
} from "services/laboratoryTestRecord/laboratoryTestRecord.service";

const getAllLaboratoryTestRecords = async (req: Request, res: Response) => {
  try {
    const data = await findAllLaboratoryTestRecords();
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getLaboratoryTestRecordByMedicalExamination = async (req: Request, res: Response) => {
  try {
    const rec = await findLaboratoryTestRecordByMedicalExamination(req.params.id);
    if (!rec) return res.status(404).json({ success: false, message: "Không tìm thấy" });
    res.json({ success: true, data: rec });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};


const putUpdateRecord = async (req: Request, res: Response) => {
  try {
    const recordId = req.params.id;
    const { testItemsResults, facilityId, equipmentId } = req.body;
    const userId = (req as any).user._id;
    if (!userId) {
      return res.status(401).json({ message: "Không xác định được người nhập kết quả" });
    }
    const updated = await updateLaboratoryTestRecord(
      recordId,
      testItemsResults,
      userId,
      facilityId,
      equipmentId
    );
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const putUpdateRecordStatus = async (req: Request, res: Response) => {
  try {
    const rec = await updateLaboratoryTestRecordStatus(req.params.id, req.body.status);
    res.json({ success: true, data: rec });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};


const putUpdateLaboratoryTestRecordPaymentStatus = async (req: Request, res: Response) => {
  try {
    const rec = await updateLaboratoryTestPaymentStatus(req.params.id, req.body.status);
    res.json({ success: true, data: rec });
  }
  catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};


export {
  getAllLaboratoryTestRecords,
  getLaboratoryTestRecordByMedicalExamination,
  putUpdateRecord,
  putUpdateRecordStatus,
  putUpdateLaboratoryTestRecordPaymentStatus
};
