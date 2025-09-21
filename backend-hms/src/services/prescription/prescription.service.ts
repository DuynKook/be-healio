import Medication from "models/Medication";
import Prescription from "models/Prescription";
import PrescriptionItem from "models/PrescriptionItem";
import "dotenv/config";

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

const dispensePrescriptionById = async (
  prescriptionId: string,
  pharmacistId: string,
  dispensedItems: { itemId: string; quantity: number }[],
  paymentMethod?: string
) => {
  console.log("prescriptionId nhận từ FE:", prescriptionId);

  const prescription = await Prescription.findById(prescriptionId).populate(
    "items"
  );
  console.log("Prescription tìm được:", prescription);
  if (!prescription) throw new Error("Không tìm thấy đơn thuốc");

  let outOfStock = false;

  for (const itemId of prescription.items as any) {
    const item = await PrescriptionItem.findById(itemId).populate("medication");
    if (!item) continue;

    const medication = await Medication.findById(item.medication._id);
    if (!medication) continue;

    if (medication.stock < item.quantity) {
      outOfStock = true;
      await item.updateOne({ status: "out_of_stock" });
    } else {
      // Trừ kho
      medication.stock -= item.quantity;
      await medication.save();

      await item.updateOne({
        dispensedQuantity: item.quantity,
        status: "dispensed",
        batchNumberAtDispense: medication.batchNumber,
        expiryDateAtDispense: medication.expiryDate,
      });
    }
  }

  await prescription.updateOne({
    status: outOfStock ? "partially_dispensed" : "dispensed",
    dispensedAt: new Date(),
    dispensedBy: pharmacistId,
    paymentStatus: "paid",
    paymentMethod: paymentMethod || prescription.paymentMethod,
  });

  return prescription;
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
  dispensePrescriptionById,
  findAllPrescriptions,
};
