import { NextFunction, Request, Response } from "express";
import 'dotenv/config'; // sử dụng dotenv để quản lý biến môi trường
import { 
    findAllSpecialties,
    findSpecialtyById,
    createSpecialty,
    updateSpecialty,
    updateSpecialtyStatus 
} from "services/medicalSpecialty/medicalSpecialty.services";

const getAllSpecialty = async (req: Request, res: Response) => {
  try {
    const departments = await findAllSpecialties(); 

    res.status(200).json({success: true, data: departments});
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const getSpecialtyById = async (req: Request, res: Response) => {
  try {
    const departments = await findSpecialtyById(req.params.id); 

    res.status(200).json({success: true, data: departments});
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const postCreateSpecialty = async (req: Request, res: Response) => {
  try {
    const { name, image, description } = req.body;
    const result = await createSpecialty({ name, image, description });
    res.status(201).json({ data: result, message: "Department created" });
  } catch (error) {
    console.error("Error creating department:", error);
    res.status(500).send("Internal Server Error");
  }
};

const putUpdateSpecialty = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, image, description, status } = req.body;
    const updateData = { name, image, description, status };
    const updated = await updateSpecialty(id, updateData);
    res.status(200).json({ success: true, data: updated, message: "Department updated" });
  } catch (error) {
    console.error("Error updating department:", error);
    res.status(500).send("Internal Server Error");
  }
};

const deleteSpecialty = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await updateSpecialtyStatus(id);
    res.status(200).json({
      message: "Xóa chuyên khoa thành công!",
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({
      message: err.message || "Xóa thất bại!",
    });
  }
};

export {
  getAllSpecialty,
  getSpecialtyById,
  postCreateSpecialty,
  putUpdateSpecialty,
  deleteSpecialty
};
