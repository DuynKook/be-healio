import LabTestCategory from "models/LabTestCategory";

const findAllCategories = async () => {
  return await LabTestCategory.find().sort({ createdAt: -1 }).lean();
};

const createCategory = async (dto: any) => {
  const cat = new LabTestCategory(dto);
  return await cat.save();
};

const updateCategory = async (id: string, dto: any) => {
  return await LabTestCategory.findByIdAndUpdate(id, dto, { new: true });
};

export {
  findAllCategories,
  createCategory,
  updateCategory,
};
