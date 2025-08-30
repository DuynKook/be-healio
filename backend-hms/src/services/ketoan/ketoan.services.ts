import getConnection from "config/connect.mongo";
import "dotenv/config";
import MedicalExamination from "models/MedicalExaminations";
import LaboratoryTestRecord from "models/LaboratoryTestRecord";
import ImagingDiagnosisForm from "models/ImagingDiagnosisForm";

const getPhieuKhamBenh = async () => {
  return await MedicalExamination.find()
    .populate("patientProfileId")
    .populate("doctorId", "fullName email")
    .populate("departmentId", "name");
};

const getPhieuXetNgiem = async () => {
  return await LaboratoryTestRecord.find();
};

const getPhieuChanDoan = async () => {
  return await ImagingDiagnosisForm.find();
};

type PaymentStatus =
  | "unpaid"
  | "partial"
  | "paid"
  | "free";

const updatePaymentStatus = async (
  type: "kham_benh" | "xet_nghiem" | "chan_doan_hinh_anh",
  id: string,
  status: PaymentStatus
) => {
  let Model;
  let updateField: any;

  if (type === "kham_benh") {
    Model = MedicalExamination;
    updateField = { paymentStatus: status };
  } else if (type === "xet_nghiem") {
    Model = LaboratoryTestRecord;
    updateField = { trangThaiThanhToan: status };
  } else if (type === "chan_doan_hinh_anh") {
    Model = ImagingDiagnosisForm;
    updateField = { trangThaiThanhToan: status };
  } else {
    throw new Error("Loại phiếu không hợp lệ");
  }

  const updated = await Model.findByIdAndUpdate(id, updateField, { new: true });
  return updated;
};
export {
  getPhieuKhamBenh,
  getPhieuXetNgiem,
  getPhieuChanDoan,
  updatePaymentStatus,
};
