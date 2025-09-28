import Prescription from "models/Prescription";
import { processPrescriptionItem } from "services/prescriptionItem/prescriptionItem.service";

const findPendingPrescriptions = async () => {
  return await Prescription.find({ status: "waiting_for_dispense" })
    .populate({
      path: "items",
      populate: {
        path: "medication",
        model: "Medication",
        select: "name stock price",
      },
    })
    .populate("doctorId", "fullName")
    .populate({
      path: "medicalExamination",
      select: "examinationCode diagnosis createdAt patientProfileId",
      populate: {
        path: "patientProfileId",
        model: "PatientProfile",
        select: "fullName birthDate gender phone address",
      },
    })
    .lean();
};

const getPrescriptionById = async (prescriptionId: string) => {
  const prescription = await Prescription.findById(prescriptionId).populate(
    "items"
  );
  if (!prescription) throw new Error("Không tìm thấy đơn thuốc");
  return prescription;
};

const updatePrescriptionStatus = async (
  prescription: any,
  pharmacistId: string,
  paymentMethod?: string
) => {
  return await prescription.updateOne({
    status: "dispensed",
    dispensedAt: new Date(),
    dispensedBy: pharmacistId,
    paymentStatus: "paid",
    paymentMethod: paymentMethod || prescription.paymentMethod,
  });
};

const dispensePrescriptionById = async (
  prescriptionId: string,
  pharmacistId: string,
  paymentMethod?: string
) => {
  const prescription = await getPrescriptionById(prescriptionId);

  // Duyệt qua từng item và cập nhật tồn kho thuốc
  for (const itemId of prescription.items as any) {
    await processPrescriptionItem(itemId);
  }

  // Cập nhật trạng thái đơn
  await updatePrescriptionStatus(prescription, pharmacistId, paymentMethod);

  return prescription;
};

const findPrescriptionById = async (prescriptionId: string) => {
  return await Prescription.findById(prescriptionId)
    .populate({
      path: "items",
      populate: {
        path: "medication",
        model: "Medication",
        select: "name stock price",
      },
    })
    .populate("doctorId", "fullName specialty")
    .populate({
      path: "medicalExamination",
      select: "examinationCode diagnosis createdAt patientProfileId",
      populate: {
        path: "patientProfileId",
        model: "PatientProfile",
        select: "fullName birthDate gender phone address",
      },
    })
    .lean();
};

const findAllPrescriptions = async () => {
  return await Prescription.find()
    .populate({
      path: "items",
      populate: {
        path: "medication",
        model: "Medication",
        select: "name stock price",
      },
    })
    .populate("doctorId", "fullName specialty")
    .populate("dispensedBy", "fullName")
    .populate({
      path: "medicalExamination",
      select: "examinationCode diagnosis createdAt patientProfileId",
      populate: {
        path: "patientProfileId",
        model: "PatientProfile",
        select: "fullName birthDate gender phone address",
      },
    })
    .lean();
};

export {
  findPendingPrescriptions,
  findPrescriptionById,
  findAllPrescriptions,
  getPrescriptionById,
  updatePrescriptionStatus,
  dispensePrescriptionById,
};
