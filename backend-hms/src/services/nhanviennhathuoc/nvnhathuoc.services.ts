import Medication from "models/Medication";
import Prescription from "models/Prescription";
import PrescriptionItem from "models/PrescriptionItem";

const findpendingPrescriptions = async () => {
  return await Prescription.find({ status: "WAITING_FOR_DISPENSE" })
    .populate({
      path: "items",
      populate: {
        path: "medication",
        model: "Medication",
      },
    })
    .populate("patientId", "fullName")
    .populate("doctorId", "fullName")
    .lean();
};

/** Lấy chi tiết đơn thuốc theo ID */
const findPrescriptionById = async (prescriptionId: string) => {
  return await Prescription.findById(prescriptionId)
    .populate({
      path: "items",
      populate: {
        path: "medication",
        model: "Medication",
      },
    })
    .populate("patientId", "fullName")
    .populate("doctorId", "fullName")
    .lean();
};

/** Phát thuốc cho một đơn */
const dispensePrescription = async (
  prescriptionId: string,
  pharmacistId: string,
  dispensedItems: { itemId: string; quantity: number }[]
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
      // Không đủ thuốc
      outOfStock = true;
      await item.updateOne({ status: "OUT_OF_STOCK" });
    } else {
      // Trừ kho
      medication.stock -= item.quantity;
      await medication.save();

      await item.updateOne({
        dispensedQuantity: item.quantity,
        status: "DISPENSED",
        batchNumberAtDispense: medication.batchNumber,
        expiryDateAtDispense: medication.expiryDate,
      });
    }
  }

  // Cập nhật trạng thái đơn
  await prescription.updateOne({
    status: outOfStock ? "partialLY_DISPENSED" : "DISPENSED",
    dispensedAt: new Date(),
    dispensedBy: pharmacistId,
  });

  return prescription;
};

/** Gợi ý thay thế thuốc (khi thiếu) */
const suggestReplacementMedication = async (ingredient: string) => {
  return await Medication.find({
    ingredient,
    stock: { $gt: 0 },
    status: "active",
  })
    .select("name stock price batchNumber expiryDate")
    .lean();
};

const findPrescription = async () => {
  return await Prescription.find()
    .populate({
      path: "items",
      populate: {
        path: "medication",
        model: "Medication",
        select: "name", // Lấy tên thuốc
      },
    })
    .populate("medicalExaminationId", "examinationCode diagnosis createdAt")
    .populate("patientId", "fullName dateOfBirth gender")
    .populate("doctorId", "fullName specialty");
};

export {
  findpendingPrescriptions,
  findPrescriptionById,
  dispensePrescription,
  suggestReplacementMedication,
  findPrescription,
};
