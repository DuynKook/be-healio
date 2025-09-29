import { Request, Response } from "express";
import { createMedicationCategory, deleteMedicationCategory, findListMedicationCategory, updateMedicationCategory } from "services/medicationCategory/medicationCategory.service";


// Lấy danh sách danh mục thuốc
const getListMedicationCategory = async (req: Request, res: Response) => {
  try {
    const categories = await findListMedicationCategory();
    res.status(200).json({ data: categories });
    return;
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).send("Internal Server Error");
  }
};

// Tạo mới danh mục thuốc
const postCreateMedicationCategory = async (req: Request, res: Response) => {
  try {
    const { name, description, status } = req.body;
    const result = await createMedicationCategory({
      name,
      description,
      status,
    });
    res.status(201).json({
      data: result,
      message: "Thêm danh mục thuốc thành công",
    });
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).send("Internal Server Error");
  }
};

// Cập nhật danh mục thuốc
const putUpdateMedicationCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, status } = req.body;
    const updateData = { name, description, status };

    const updated = await updateMedicationCategory(id, updateData);
    res.status(200).json({
      data: updated,
      message: "Cập nhật danh mục thuốc thành công",
    });
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).send("Internal Server Error");
  }
};

// Xóa (hoặc ngừng sử dụng) danh mục thuốc
const deleteMedicationCategoryController = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;
    const result = await deleteMedicationCategory(id);
    res.status(200).json({
      message: "Xóa danh mục thuốc thành công!",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      message: error.message || "Xóa thất bại!",
    });
  }
};

export {
  getListMedicationCategory,
  postCreateMedicationCategory,
  putUpdateMedicationCategory,
  deleteMedicationCategoryController,
};
