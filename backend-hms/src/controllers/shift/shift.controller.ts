import { NextFunction, Request, Response } from "express";
import dayjs from "dayjs";
import "dotenv/config";
import { findAllShifts } from "services/shift/shift.service";

const getAllShifts = async (req: Request, res: Response) => {
  try {
    const data = await findAllShifts();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export { getAllShifts };
