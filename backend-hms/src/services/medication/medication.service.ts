import "dotenv/config";
import Medication from "models/Medication";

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

const findListMedication = async () => {
  return await Medication.find().lean();
};

export { suggestReplacementMedication, findListMedication };
