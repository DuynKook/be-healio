import { Request, Response } from "express";
import { 
    findAllCategories,
    createCategory,
    updateCategory
} from "services/labTestCategory/labTestCategory.services";

const getAllCategories = async (req: Request, res: Response) => {
  try {
    const data = await findAllCategories();
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const postCreateCategory = async (req: Request, res: Response) => {
  try {
    const cat = await createCategory(req.body);
    res.status(201).json({ success: true, data: cat });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const putUpdateCategory = async (req: Request, res: Response) => {
  try {
    const cat = await updateCategory(req.params.id, req.body);
    if (!cat) return res.status(404).json({ success: false, message: "Không tồn tại" });
    res.json({ success: true, data: cat });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export {
  getAllCategories,
  postCreateCategory,
  putUpdateCategory,
};
