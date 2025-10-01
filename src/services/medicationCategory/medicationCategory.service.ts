import MedicationCategory from "models/MedicationCategory";

const findListMedicationCategory = async () => {
  return await MedicationCategory.find().lean();
};

const createMedicationCategory = async (data: any) => {
  const newCategory = new MedicationCategory(data);
  return await newCategory.save();
};

const updateMedicationCategory = async (id: string, data: any) => {
  return await MedicationCategory.findByIdAndUpdate(id, data, { new: true });
};

const deleteMedicationCategory = async (id: string) => {
  return await MedicationCategory.findByIdAndDelete(id);
};

export {
  findListMedicationCategory,
  createMedicationCategory,
  updateMedicationCategory,
  deleteMedicationCategory,
};
