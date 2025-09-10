import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import {
  addNewPatientProfile,
  fetchAllPatients,
  findPatientProfilesById,
  findPatientProfilesByUserID,
  modifyPatientProfile,
} from "services/patientProfile/patientProfie.service";
import PatientProfile from "models/PatientProfile";

const getPatientProfilesByUserId = async (req: Request, res: Response) => {
  const { patientId } = req.params;
  try {
    const profiles = await findPatientProfilesByUserID(patientId);
    res.status(200).json({ data: profiles });
  } catch (error) {
    console.error("Error fetching profile:", error.message, error.stack);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getPatientProfileById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const profile = await findPatientProfilesById(id);
    res.status(200).json({ data: profile });
    return;
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const updatePatientProfile = async (req: Request, res: Response) => {
  try {
    const {
      patientId,
      fullName,
      dateOfBirth,
      phoneNumber,
      gender,
      occupation,
      identityNumber,
      email,
      ethnicity,
      insuranceNumber,
      address,
    } = req.body;

    // Gọi hàm xử lý update, nhận về profile vừa cập nhật
    const updatedProfile = await modifyPatientProfile(
      patientId,
      fullName,
      dateOfBirth ? new Date(dateOfBirth) : undefined,
      phoneNumber,
      gender,
      occupation,
      identityNumber,
      email,
      ethnicity,
      insuranceNumber,
      address
    );

    res.status(200).json({
      success: true,
      message: "Cập nhật hồ sơ bệnh nhân thành công",
      profile: updatedProfile, // trả về profile mới
    });
    return;
  } catch (error) {
    console.error("Lỗi cập nhật hồ sơ bệnh nhân:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi cập nhật hồ sơ bệnh nhân",
    });
    return;
  }
};

const createPatientProfile = async (req: Request, res: Response) => {
  try {
    const {
      patientId,
      fullName,
      dateOfBirth,
      phoneNumber,
      gender,
      occupation,
      identityNumber,
      insuranceNumber,
      email,
      ethnicity,
      address,
    } = req.body;

    // Kiểm tra trùng
    const existingPhone = await PatientProfile.findOne({ phoneNumber });
    if (existingPhone) {
      return res.status(400).json({
        success: false,
        message: "Số điện thoại đã được sử dụng",
      });
    }

    const existingEmail = await PatientProfile.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: "Email đã được sử dụng",
      });
    }

    const existingIdentity = await PatientProfile.findOne({ identityNumber });
    if (existingIdentity) {
      return res.status(400).json({
        success: false,
        message: "CCCD/CMND đã được sử dụng",
      });
    }

    if (insuranceNumber) {
      const existingInsurance = await PatientProfile.findOne({
        insuranceNumber,
      });
      if (existingInsurance) {
        return res.status(400).json({
          success: false,
          message: "Số bảo hiểm y tế đã được sử dụng",
        });
      }
    }

    // Gọi service tạo mới hồ sơ
    const newProfile = await addNewPatientProfile(
      patientId,
      fullName,
      dateOfBirth ? new Date(dateOfBirth) : null,
      phoneNumber,
      gender,
      occupation,
      identityNumber,
      insuranceNumber,
      email,
      ethnicity,
      address
    );

    res.status(201).json({
      success: true,
      message: "Tạo hồ sơ bệnh nhân thành công",
      profile: newProfile,
    });
  } catch (err: any) {
    console.error("Lỗi khi tạo hồ sơ bệnh nhân:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Tạo hồ sơ thất bại",
    });
  }
};

// lấy tất cả hồ sơ bệnh nhân - quản lý nhân sự
const getAllPatientProfiles = async (req: Request, res: Response) => {
  try {
    const profiles = await fetchAllPatients();
    res.status(200).json({ success: true, data: profiles });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export {
  updatePatientProfile,
  createPatientProfile,
  getPatientProfileById,
  getPatientProfilesByUserId,
  getAllPatientProfiles,
};
