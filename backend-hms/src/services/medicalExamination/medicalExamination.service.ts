import getConnection from "config/connect.mongo";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import ImagingDiagnosticForm from "models/ImagingDiagnosticForm";
import ImagingDiagnosticItem from "models/ImagingDiagnosticItem";
import LaboratoryTestItem from "models/LaboratoryTestItem";
import LaboratoryTestRecord from "models/LaboratoryTestRecord";
import MedicalExamination from "models/MedicalExaminations";
import Medication from "models/Medication";
import Prescription from "models/Prescription";
import PrescriptionItem from "models/PrescriptionItem";
import TimeSlot from "models/TimeSlot";
import WorkSchedules from "models/WorkSchedules";
import WorkSlot from "models/WorkSlot";
import mongoose from "mongoose";

const findAllMedicalExaminations = async () => {
  return await MedicalExamination.find()
    .populate("patientProfileId") // thông tin bệnh nhân
    .populate("doctorId", "fullName email") // thông tin bác sĩ
    .populate("departmentId", "name") // chuyên khoa
    // --- phiếu xét nghiệm ---
    .populate({
      path: "labTestOrders",
      populate: [
        {
          path: "testItems",
          populate: { path: "laboratoryTestCategoryId" },
        },
        { path: "equipmentId", select: "name type" },
        { path: "facilityId", select: "name type location" },
      ],
    })
    // --- phiếu chẩn đoán hình ảnh ---
    .populate({
      path: "imagingOrders",
      populate: [
        {
          path: "imagingItems", // virtual
          populate: { path: "imagingCategoryId" }, // thông tin loại hình ảnh
        },
        { path: "equipmentId", select: "name type" },
        { path: "facilityId", select: "name type location" },
      ],
    })
    .lean();
};

const findMedicalExaminationByID = async (id: string) => {
  return await MedicalExamination.findById(id)
    .populate("patientProfileId")
    .populate("doctorId", "fullName email")
    .populate("departmentId", "name")
    .populate({
      path: "prescriptionId",
      populate: {
        path: "items",
        populate: { path: "medication", select: "name unit usage ingredient" },
      },
    })
    .populate({
      path: "labTestOrders",
      populate: {
        path: "testItems",
        populate: { path: "laboratoryTestCategoryId" },
      },
    })
    .populate({
      path: "imagingOrders",
      populate: {
        path: "imagingItems",
        populate: { path: "imagingCategoryId" },
      },
    })

    .lean();
};

const findMedicalExaminationByPatientID = async (patientId: string) => {
  return await MedicalExamination.find({ patientId })
    .populate("patientProfileId")
    .populate("doctorId", "fullName email")
    .populate("departmentId", "name")
    .populate({
      path: "labTestOrders",
      populate: {
        path: "testItems",
        populate: { path: "laboratoryTestCategoryId" },
      },
    })
    .populate({
      path: "imagingOrders",
      populate: {
        path: "imagingItems",
        populate: { path: "imagingCategoryId" },
      },
    })
    .populate({
      path: "prescriptionId",
      populate: {
        path: "items",
        populate: {
          path: "medication",
          select: "name unit usage ingredient salePrice",
        },
      },
    })
    .lean();
};

const findMedicalExaminationByDoctorID = async (doctorId: string) => {
  return await MedicalExamination.find({ doctorId })
    .populate("patientProfileId")
    .populate("doctorId")
    .populate("departmentId")
    .populate({
      path: "labTestOrders",
      populate: {
        path: "testItems",
        populate: { path: "laboratoryTestCategoryId" },
      },
    })
    .populate({
      path: "imagingOrders",
      populate: {
        path: "imagingItems",
        populate: { path: "imagingCategoryId" },
      },
    })
    .populate({
      path: "prescriptionId",
      populate: {
        path: "items",
        populate: {
          path: "medication",
          select: "name unit usage ingredient salePrice",
        },
      },
    })

    .lean();
};

const findPatientBySpecialty = async (departmentId: string) => {
  const records = await MedicalExamination.find({ departmentId })
    .populate("patientProfileId")
    .populate("doctorId", "fullName email")
    .populate("departmentId", "name")
    .populate({
      path: "labTestOrders",
      populate: {
        path: "testItems",
        populate: { path: "laboratoryTestCategoryId" },
      },
    })
    .populate({
      path: "imagingOrders",
      populate: {
        path: "imagingItems",
        populate: { path: "imagingCategoryId" },
      },
    })
    .populate({
      path: "prescriptionId",
      populate: {
        path: "items",
        populate: {
          path: "medication",
          select: "name unit usage ingredient salePrice",
        },
      },
    })

    .lean();

  const grouped = records.reduce((acc, exam: any) => {
    const patient = exam.patientProfileId;
    if (!patient?._id) return acc;

    const id = patient._id.toString();
    if (!acc[id]) {
      acc[id] = {
        patientProfileId: patient._id,
        fullName: patient.fullName,
        phone: patient.phoneNumber,
        email: patient.email,
        address: patient.address,
        soLanDaKham: 1,
        lichKham: [exam],
      };
    } else {
      acc[id].soLanDaKham += 1;
      acc[id].lichKham.push(exam);
    }
    return acc;
  }, {} as Record<string, any>);

  return Object.values(grouped);
};

const createMedicalExamination = async (data: any) => {
  const {
    patientProfileId,
    patientId,
    doctorId,
    departmentId,
    scheduledDate,
    scheduledTimeSlot,
    reasonForVisit,
    consultationType,
    timeSlotId,
    paymentMethod,
    paymentStatus,
    price,
    discountedPrice,
  } = data;

  const parsedDate = new Date(`${scheduledDate}T00:00:00.000Z`);

  // Lấy số thứ tự (queueNumber) trong ngày
  const currentMax = await MedicalExamination.findOne({
    doctorId,
    scheduledDate: parsedDate,
  }).sort({ queueNumber: -1 });

  const newQueueNumber = (currentMax?.queueNumber || 0) + 1;

  const newExam = await MedicalExamination.create({
    patientProfileId,
    patientId,
    doctorId,
    departmentId,
    scheduledDate: parsedDate,
    scheduledTimeSlot,
    reasonForVisit,
    consultationType,
    timeSlotId,
    paymentMethod,
    paymentStatus: paymentStatus || "pending",
    price,
    discountedPrice,
    queueNumber: newQueueNumber,
  });

  return newExam;
};

const updateMedicalExamination = async (
  examinationId: string,
  doctorId: string,
  departmentId: string,
  scheduledDate: string,
  scheduledTimeSlot: string, // "09:00-09:30"
  reasonForVisit: string,
  consultationType: string
) => {
  const parsedDate = new Date(`${scheduledDate}T00:00:00.000Z`);
  if (isNaN(parsedDate.getTime())) {
    throw new Error("Ngày khám không hợp lệ");
  }

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    // 1. Tìm timeSlotId mới
    const timeSlotDoc = await TimeSlot.findOne({
      timeRange: scheduledTimeSlot.trim(),
    });
    if (!timeSlotDoc)
      throw new Error(`Khung giờ không hợp lệ: ${scheduledTimeSlot}`);
    const newTimeSlotId = timeSlotDoc._id;

    // 2. Tìm phiếu khám cũ
    const oldExam = await MedicalExamination.findById(examinationId).session(
      session
    );
    if (!oldExam) throw new Error("Không tìm thấy phiếu khám");

    // 3. Kiểm tra hạn sửa 12 giờ
    if (oldExam.scheduledDate) {
      const deadline = new Date(oldExam.scheduledDate);
      deadline.setHours(deadline.getHours() - 12);
      if (new Date() > deadline) {
        throw new Error(
          "Không thể sửa phiếu khám vì đã quá hạn 12 giờ trước giờ khám"
        );
      }
    }

    // 4. Giải phóng slot cũ (nếu có)
    if (oldExam.timeSlotId) {
      const oldDate = new Date(oldExam.scheduledDate);
      oldDate.setHours(0, 0, 0, 0);

      await WorkSchedules.updateOne(
        {
          doctorId: oldExam.doctorId,
          date: oldDate,
          "slots.timeSlotId": oldExam.timeSlotId,
        },
        { $set: { "slots.$.status": "available" } },
        { session }
      );
    }

    // 5. Đặt slot mới
    const res = await WorkSchedules.updateOne(
      {
        doctorId,
        date: parsedDate,
        "slots.timeSlotId": newTimeSlotId,
        "slots.status": "available",
      },
      { $set: { "slots.$.status": "booked" } },
      { session }
    );
    if (res.modifiedCount === 0) {
      throw new Error("Slot mới không còn trống hoặc không hợp lệ");
    }

    // 6. Cập nhật phiếu khám
    const updatedExam = await MedicalExamination.findByIdAndUpdate(
      examinationId,
      {
        doctorId,
        departmentId,
        scheduledDate: parsedDate,
        timeSlotId: newTimeSlotId,
        scheduledTimeSlot, // vẫn lưu chuỗi giờ để hiển thị
        reasonForVisit,
        consultationType,
      },
      { new: true, session }
    );

    await session.commitTransaction();
    return updatedExam;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

const cancelMedicalExamination = async (examId: string) => {
  if (!mongoose.Types.ObjectId.isValid(examId)) {
    throw new Error("Invalid medical examination id");
  }

  const exam = await MedicalExamination.findById(examId);
  if (!exam) throw new Error("Medical examination not found");

  // check hạn hủy
  if (exam.scheduledDate) {
    const deadline = new Date(exam.scheduledDate);
    deadline.setHours(deadline.getHours() - 12);
    if (new Date() > deadline) {
      throw new Error("Không thể hủy vì quá hạn 12 giờ trước giờ khám");
    }
  }

  exam.status = "cancelled";
  await exam.save();

  // release workSlot
  if (exam.timeSlotId) {
    const workSlot = await WorkSlot.findOne({
      timeSlotId: exam.timeSlotId,
      examinationId: exam._id,
    });
    if (workSlot) {
      workSlot.status = "available";
      workSlot.examinationId = null;
      await workSlot.save();
    }
  }

  return exam;
};

const updatePaymentStatus = async (id: string, status: string) => {
  const validStatuses = [
    "pending",
    "partial",
    "paid",
    "refunded",
    "failed",
    "cancelled",
  ];
  if (!validStatuses.includes(status)) {
    throw new Error("Trạng thái thanh toán không hợp lệ");
  }
  const result = await MedicalExamination.updateOne(
    { _id: id },
    { paymentStatus: status }
  );
  if (result.modifiedCount === 0) {
    throw new Error("Cập nhật trạng thái thanh toán không thành công");
  }
  return result;
};

const updateStatusMedicalExamination = async (
  id: string,
  status: string,
  reason?: string
) => {
  const allowedStatuses = [
    "pending",
    "in_progress",
    "completed",
    "cancelled",
  ] as const;
  type StatusType = (typeof allowedStatuses)[number];

  if (!allowedStatuses.includes(status as StatusType)) {
    throw new Error("Invalid status value");
  }

  const medicalExamination = await MedicalExamination.findById(id);
  if (!medicalExamination) {
    throw new Error("Medical examination not found");
  }

  medicalExamination.status = status as StatusType;

  // nếu hủy thì lưu lý do
  if (status === "cancelled" && reason) {
    medicalExamination.cancelReason = reason;
  }

  return await medicalExamination.save();
};

const updateResultMedicalExamination = async (
  id: string,
  result: {
    pastMedicalHistory: string;
    diagnosis: string;
    conclusion: string;
    doctorInstructions: string;
    vitalSigns: {
      temperature?: number;
      bloodPressure?: string;
      heartRate?: number;
      respiratoryRate?: number;
      weight?: number;
      height?: number;
      drugAllergy?: string;
    };
    prescriptionItems: {
      medicationId: string;
      dosage: string;
      frequency: number;
      duration: number;
      instructions?: string;
    }[];
  }
) => {
  const medicalExam = await MedicalExamination.findById(id);
  if (!medicalExam) throw new Error("Không tìm thấy phiếu khám");

  // --- cập nhật thông tin cơ bản ---
  medicalExam.pastMedicalHistory = result.pastMedicalHistory;
  medicalExam.diagnosis = result.diagnosis;
  medicalExam.conclusion = result.conclusion;
  medicalExam.doctorInstructions = result.doctorInstructions;
  medicalExam.vitalSigns = {
    heartRate: result.vitalSigns?.heartRate ?? null,
    bloodPressure: result.vitalSigns?.bloodPressure ?? "",
    temperature: result.vitalSigns?.temperature ?? null,
    respiratoryRate: result.vitalSigns?.respiratoryRate ?? null,
    weight: result.vitalSigns?.weight ?? null,
    height: result.vitalSigns?.height ?? null,
    drugAllergy: result.vitalSigns?.drugAllergy ?? "",
  };
  medicalExam.status = "completed";

  // --- xử lý đơn thuốc cũ ---
  if (medicalExam.prescriptionId) {
    const oldPrescription = await Prescription.findById(
      medicalExam.prescriptionId as unknown as mongoose.Types.ObjectId
    );

    if (oldPrescription) {
      if (
        ["dispensed", "out_of_stock", "replaced"].includes(
          oldPrescription.status
        )
      ) {
        throw new Error(
          "Đơn thuốc đã được phát/đang xử lý, không thể cập nhật"
        );
      }

      await PrescriptionItem.deleteMany({
        _id: { $in: oldPrescription.items },
      });
      await Prescription.findByIdAndDelete(oldPrescription._id);
    }

    medicalExam.prescriptionId = null;
  }

  // --- tạo đơn thuốc mới ---
  if (result.prescriptionItems && result.prescriptionItems.length > 0) {
    const prescriptionItemIds: mongoose.Types.ObjectId[] = [];
    let totalPrice = 0;

    for (const item of result.prescriptionItems) {
      const med = await Medication.findById(item.medicationId);
      if (!med)
        throw new Error(`Không tìm thấy thuốc ID: ${item.medicationId}`);

      const quantity = item.frequency * item.duration;
      const subTotal = med.salePrice * quantity;

      const newItem = await PrescriptionItem.create({
        medication: med._id,
        dosage: item.dosage,
        frequency: item.frequency,
        duration: item.duration,
        quantity,
        instructions: item.instructions || "",
        price: med.salePrice,
        subTotal,
      });

      totalPrice += subTotal;
      prescriptionItemIds.push(newItem._id as mongoose.Types.ObjectId);
    }

    const newPrescription = await Prescription.create({
      medicalExaminationId: medicalExam._id,
      doctorId: medicalExam.doctorId,
      patientId: medicalExam.patientId,
      items: prescriptionItemIds,
      totalPrice,
      status: "waiting_for_dispense",
    });

    medicalExam.prescriptionId = newPrescription._id;
  }

  await medicalExam.save();

  return await MedicalExamination.findById(medicalExam._id)
    .populate({
      path: "prescriptionId",
      populate: {
        path: "items",
        populate: {
          path: "medication",
          select: "name unit usage ingredient salePrice",
        },
      },
    })
    .lean();
};

const createClinicalOrders = async ({
  appointmentId,
  xetNghiem,
  chanDoanHinhAnh,
}: {
  appointmentId: string;
  xetNghiem?: { id: string }[];
  chanDoanHinhAnh?: { id: string }[];
}) => {
  const medicalExam = await MedicalExamination.findById(appointmentId);
  if (!medicalExam) throw new Error("Không tìm thấy phiếu khám");

  let phieuXetNghiemDoc = null;
  let phieuChanDoanDoc = null;

  // --- Tạo phiếu xét nghiệm ---
  if (xetNghiem?.length) {
    const count = await LaboratoryTestRecord.countDocuments({
      medicalExaminationId: appointmentId,
    });
    const nextSTT = count + 1;

    phieuXetNghiemDoc = await LaboratoryTestRecord.create({
      medicalExaminationId: appointmentId,
      sequenceNumber: nextSTT,
      status: "pending",
      paymentStatus: "pending",
    });

    const testItems = xetNghiem.map((x) => ({
      laboratoryTestRecordId: phieuXetNghiemDoc._id,
      laboratoryTestCategoryId: x.id,
      result: null,
      note: "",
    }));
    await LaboratoryTestItem.insertMany(testItems);

    // liên kết ngược về phiếu khám
    medicalExam.labTestOrders.push(phieuXetNghiemDoc._id);
  }

  // --- Tạo phiếu chẩn đoán hình ảnh ---
  if (chanDoanHinhAnh?.length) {
    const count = await ImagingDiagnosticForm.countDocuments({
      medicalExaminationId: appointmentId,
    });
    const nextSTT = count + 1;

    phieuChanDoanDoc = await ImagingDiagnosticForm.create({
      medicalExaminationId: appointmentId,
      sequenceNumber: nextSTT,
      status: "pending",
      paymentStatus: "pending",
    });

    const imagingItems = chanDoanHinhAnh.map((c) => ({
      imagingFormId: phieuChanDoanDoc._id,
      imagingCategoryId: c.id,
      result: null,
      conclusion: "",
    }));
    await ImagingDiagnosticItem.insertMany(imagingItems);

    // liên kết ngược về phiếu khám
    medicalExam.imagingOrders.push(phieuChanDoanDoc._id);
  }

  await medicalExam.save();

  return { phieuXetNghiemDoc, phieuChanDoanDoc };
};

type PaymentStatus = "unpaid" | "partial" | "paid" | "free";

const updateRecordPaymentStatus = async (
  type: "kham_benh" | "xet_nghiem" | "chan_doan_hinh_anh",
  id: string,
  status: PaymentStatus
) => {
  let Model: any;

  if (type === "kham_benh") {
    Model = MedicalExamination;
  } else if (type === "xet_nghiem") {
    Model = LaboratoryTestRecord;
  } else if (type === "chan_doan_hinh_anh") {
    Model = ImagingDiagnosticForm;
  } else {
    throw new Error("Loại phiếu không hợp lệ");
  }

  return await Model.findByIdAndUpdate(
    id,
    { paymentStatus: status },
    { new: true }
  );
};
export {
  findAllMedicalExaminations,
  findMedicalExaminationByDoctorID,
  findMedicalExaminationByPatientID,
  findPatientBySpecialty,
  createMedicalExamination,
  updateMedicalExamination,
  cancelMedicalExamination,
  updatePaymentStatus,
  updateStatusMedicalExamination,
  updateResultMedicalExamination,
  createClinicalOrders,
  updateRecordPaymentStatus,
  findMedicalExaminationByID,
};
