import LabTestCategory from "models/LabTestCategory";

const findAllLabTestCategories = async () => {
  return await LabTestCategory.find().sort({ createdAt: -1 }).lean();
};

const createLabTestCategory = async (dto: any) => {
  const cat = new LabTestCategory(dto);
  return await cat.save();
};

const updateLabTestCategory = async (id: string, dto: any) => {
  return await LabTestCategory.findByIdAndUpdate(id, dto, { new: true });
};

export {
  findAllLabTestCategories,
  createLabTestCategory,
  updateLabTestCategory,
};
