import { Request, Response } from "express";
import { 
  createLabTestCategory,
  findAllLabTestCategories,
  updateLabTestCategory, 

} from "services/labTestCategory/labTestCategory.service";

const getAllLabTestCategories = async (req: Request, res: Response) => {
  try {
    const data = await findAllLabTestCategories();
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const postCreateLabTestCategory = async (req: Request, res: Response) => {
  try {
    const cat = await createLabTestCategory(req.body);
    res.status(201).json({ success: true, data: cat });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const putUpdateLabTestCategory = async (req: Request, res: Response) => {
  try {
    const cat = await updateLabTestCategory(req.params.id, req.body);
    if (!cat) return res.status(404).json({ success: false, message: "Không tồn tại" });
    res.json({ success: true, data: cat });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export {
  getAllLabTestCategories,
  postCreateLabTestCategory,
  putUpdateLabTestCategory,
};
