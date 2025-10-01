import { NextFunction, Request, Response } from "express";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import { findAllTimeSlots } from "services/timeSlot/timeSlot.service";

const getTimeSlots = async (req: Request, res: Response) => {
  try {
    const listTimeSlots = await findAllTimeSlots();
    res.status(200).json({ data: listTimeSlots });
    return;
  } catch (error) {
    console.error("Error fetching time slots:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

export { getTimeSlots };
