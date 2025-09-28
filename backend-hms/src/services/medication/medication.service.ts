import Medication from "models/Medication";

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

const getMedicationFromItem = async (item: any) => {
  if (!item.medication) return null;
  return await Medication.findById(item.medication._id);
};

const decreaseMedicationStock = async (medication: any, quantity: number) => {
  medication.stock -= quantity;
  return await medication.save();
};

export {
  suggestReplacementMedication,
  findListMedication,
  getMedicationFromItem,
  decreaseMedicationStock,
};
