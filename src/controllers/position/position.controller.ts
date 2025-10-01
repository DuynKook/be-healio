import { NextFunction, Request, Response } from "express";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import {
  addNewPosition,
  findAllPositions,
  modifyPositionById,
  deactivatePositionById,
} from "services/position/position.service";

const getAllPositions = async (req: Request, res: Response) => {
  try {
    const positions = await findAllPositions(); // Lấy danh sách vị trí từ service
    res.status(200).json({ data: positions }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const createPosition = async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    const result = await addNewPosition({ name, description });
    res.status(201).json({ data: result, message: "Thêm chức vụ thành công" });
  } catch (error) {
    console.error("Error creating position:", error);
    res.status(500).send("Internal Server Error");
  }
};

const updatePosition = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, status } = req.body;
    const updateData = { name, description, status };
    const updated = await modifyPositionById(id, updateData);
    res
      .status(200)
      .json({ data: updated, message: "Cập nhật chức vụ thành công" });
  } catch (error) {
    console.error("Error updating position:", error);
    res.status(500).send("Internal Server Error");
  }
};

const deletePosition = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await deactivatePositionById(id);
    res.status(200).json({
      message: "Xóa chức vụ thành công!",
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({
      message: err.message || "Xóa thất bại!",
    });
  }
};

export { getAllPositions, createPosition, updatePosition, deletePosition };
