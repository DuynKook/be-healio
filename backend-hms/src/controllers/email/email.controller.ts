import { NextFunction, Request, Response } from "express";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import path from "path";
import fs from "fs";
import mailer from "utils/mailer";
import {
  sendAppointmentCancellationEmail,
  sendAppointmentConfirmationEmail,
  sendEmailResult,
} from "src/services/email/email.services";

const sendEmail = async (req: Request, res: Response) => {
  try {
    const { email, subject, message, cc } = req.body;

    const options: any = {};

    // Nếu cc là mảng, giữ nguyên. Nếu là chuỗi, tách theo dấu phẩy
    if (cc && typeof cc === "string" && cc.trim() !== "") {
      options.cc = cc.split(",").map((email) => email.trim());
    } else if (Array.isArray(cc)) {
      options.cc = cc.map((email) => email.trim());
    }

    await mailer.sendMail(email, subject, message, options);

    res.status(200).json({ success: true, message: "Email sent successfully" });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({
      success: false,
      message: "failed to send email",
    });
  }
};

const sendEmailLichKham = async (req: Request, res: Response) => {
  try {
    const {
      email,
      hoTen,
      ngayKham,
      gioKham,
      hinhThucKham,
      tenBacSi,
      khoa,
      diaChi,
      soThuTu,
      giaKham,
      daThanhToan,
      soTienConLai,
    } = req.body;
    await sendAppointmentConfirmationEmail({
      email,
      hoTen,
      ngayKham,
      gioKham,
      hinhThucKham,
      tenBacSi,
      khoa,
      diaChi,
      soThuTu,
      giaKham,
      daThanhToan,
      soTienConLai,
    });
    res.status(200).send("Xác nhận lịch khám đã được gửi!");
    return;
  } catch (err) {
    console.error("Lỗi gửi email:", err);
    res.status(500).send("Không gửi được email.");
    return;
  }
};

const sendCancellationEmail = async (req: Request, res: Response) => {
  try {
    await sendAppointmentCancellationEmail(req.body);
    res.status(200).send("Email hủy lịch khám đã được gửi!");
    return;
  } catch (err) {
    console.error("Lỗi gửi email hủy lịch:", err);
    res.status(500).send("Không gửi được email hủy lịch.");
    return;
  }
};

const sendEmailExaminationResult = async (req: Request, res: Response) => {
  try {
    const {
      email,
      hoTenBN,
      tenBacSi,
      khoa,
      ngayKham,
      gioKham,
      hinhThucKham,
      soThuTu,
      lyDoKham,
      tienSu,
      chuanDoan,
      ketLuan,
      donThuoc = [],
    } = req.body;

    // Gửi email
    await sendEmailResult({
      email,
      hoTenBN,
      tenBacSi,
      khoa,
      ngayKham,
      gioKham,
      hinhThucKham,
      soThuTu,
      lyDoKham,
      tienSu,
      chuanDoan,
      ketLuan,
      donThuoc,
    });

    // Trả response cho client
    res.status(200).json({
      success: true,
      message: "Email kết quả khám bệnh đã được gửi thành công",
    });
    return;
  } catch (err) {
    console.error("Lỗi gửi email:", err);
    res.status(500).json({
      success: false,
      message: "Không gửi được email",
      error: err.message,
    });
    return;
  }
};

export {
  sendEmail,
  sendEmailLichKham,
  sendCancellationEmail,
  sendEmailExaminationResult,
};
