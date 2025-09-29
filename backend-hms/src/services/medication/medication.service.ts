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
  return await Medication.find()
    .populate("category", "name description")
    .lean();
};

const getMedicationFromItem = async (item: any) => {
  if (!item.medication) return null;
  return await Medication.findById(item.medication._id);
};

const decreaseMedicationStock = async (medication: any, quantity: number) => {
  medication.stock -= quantity;
  return await medication.save();
};

const createMedication = async (data: any) => {
  const newMedication = new Medication(data);
  return await newMedication.save();
};

const updateMedication = async (id: string, data: any) => {
  return await Medication.findByIdAndUpdate(id, data, { new: true });
};

const deleteMedication = async (id: string) => {
  return await Medication.findByIdAndDelete(id);
};

export {
  suggestReplacementMedication,
  findListMedication,
  getMedicationFromItem,
  decreaseMedicationStock,
  createMedication,
  updateMedication,
  deleteMedication,
};
