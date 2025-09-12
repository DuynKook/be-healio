import getConnection from "config/connect.mongo";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import ImagingDiagnosticForm from "models/ImagingDiagnosticForm";
import LaboratoryTestRecord from "models/LaboratoryTestRecord";
import MedicalExamination from "models/MedicalExaminations";

const findAllMedicalExaminations = async () => {
  return await MedicalExamination.find()
    .populate("patientProfileId")
    .populate("doctorId", "fullName email")
    .populate("departmentId", "name");
};

const findMedicalExaminationByPatientID = async (patientId: string) => {
  return await MedicalExamination.find({ patientId })
    .populate(
      "patientProfileId",
      "fullName email phoneNumber dateOfBirth gender address"
    )
    .populate("doctorId", "fullName email")
    .populate("departmentId", "name")
    .populate({
      path: "prescriptionId",
      populate: {
        path: "items",
        populate: {
          path: "medication",
          select: "name unit usage ingredient",
        },
      },
    })
    .populate({
      path: "phieuXetNghiemIds",
      populate: { path: "testItems.laboratoryTestCategoryId" },
    })
    .populate({
      path: "phieuChanDoanHinhAnhIds",
      populate: { path: "imagingOrderList.imagingCategoryId" },
    })
    .populate({
      path: "scheduledTimeSlot",
      select: "timeRange start end",
    })
    .sort({ scheduledDate: -1 })
    .lean();
};

const findMedicalExaminationByDoctorID = async (doctorId: string) => {
  return await MedicalExamination.find({ doctorId })
    .populate("patientProfileId")
    .populate("doctorId")
    .populate("departmentId")
    .populate({
      path: "prescriptionId",
      populate: {
        path: "items",
        populate: {
          path: "medication",
          select: "name unit usage ingredient",
        },
      },
    })
    .populate({
      path: "phieuXetNghiemIds",
      populate: {
        path: "testItems.laboratoryTestCategoryId",
        model: "LabTestCategory", // quan trọng để mongoose biết model
        select: "name group unit referenceRange price", // chọn field cần thiết
      },
    })
    .populate({
      path: "phieuChanDoanHinhAnhIds",
      populate: {
        path: "imagingOrderList.imagingCategoryId",
        model: "ImagingDiagnosticCategory",
        select: "name modality bodyPart price",
      },
    })
    .lean();
};

const findMedicalExaminationById = async (id: string) => {
  return await MedicalExamination.findById(id)
    .populate("patientProfileId")
    .populate("doctorId", "fullName email")
    .populate("departmentId", "name");
};

const findPatientBySpecialty = async (departmentId: String) => {
  try {
    const records = await MedicalExamination.find({
      departmentId,
    })
      .populate("patientProfileId")
      .populate("patientId", "fullName email phoneNumber")
      .populate("doctorId", "fullName specialty")
      .populate("departmentId", "name")
      .populate({
        path: "prescriptionId",
        populate: {
          path: "items",
          model: "PrescriptionItem",
          populate: {
            path: "medication",
            select: "name unit",
          },
        },
      })
      .populate({
        path: "phieuXetNghiemIds",
        populate: { path: "testItems.laboratoryTestCategoryId" },
      })
      .populate({
        path: "phieuChanDoanHinhAnhIds",
        populate: { path: "imagingOrderList.imagingCategoryId" },
      })
      .sort({ scheduledDate: -1 })
      .lean();

    // Gom nhóm theo patientProfileId
    const grouped = records.reduce((acc, exam) => {
      const patient = exam.patientProfileId as any;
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
    }, {});

    return Object.values(grouped);
  } catch (err) {
    throw new Error(err.message);
  }
};

const createMedicalExamination = async (data: any) => {
  const {
    patientProfileId,
    patientId,
    doctorId,
    scheduledDate,
    scheduledTimeSlot,
    reasonForVisit,
    paymentMethod,
    paymentStatus,
    price,
    giaKhamSauGiamBHYT,
    amountpaid = 0,
    consultationType,
    departmentId,
    depositType,
  } = data;

  if (!departmentId) {
    throw new Error("Thiếu departmentId trong payload");
  }

  const parsedDate = new Date(`${scheduledDate}T00:00:00.000Z`);
  if (isNaN(parsedDate.getTime())) {
    throw new Error("Ngày khám không hợp lệ");
  }

  // Tính số thứ tự (lấy số lớn nhất trong ngày & bác sĩ)
  const currentMax = await MedicalExamination.findOne({
    doctorId,
    scheduledDate: parsedDate,
  }).sort({ queueNumber: -1 });

  const newQueueNumber = (currentMax?.queueNumber || 0) + 1;

  const newExam = await MedicalExamination.create({
    patientProfileId,
    patientId,
    doctorId,
    scheduledDate: parsedDate,
    scheduledTimeSlot,
    reasonForVisit,
    paymentMethod: paymentMethod?.toLowerCase(),
    paymentStatus: paymentStatus,
    price,
    giaKhamSauGiamBHYT,
    amountpaid,
    consultationType,
    departmentId,
    queueNumber: newQueueNumber,
    depositType: depositType,
  });

  return newExam;
};

const updateMedicalExamination = async (
  examinationId: string,
  doctorId: string,
  departmentId: string,
  scheduledDate: string,
  scheduledTimeSlot: string, // Chuỗi giờ kiểu "09:00-09:30"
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

    // 1. Lấy timeSlotId mới từ chuỗi giờ
    const timeSlotDoc = await TimeSlot.findOne({
      timeRange: scheduledTimeSlot.trim(),
    });
    if (!timeSlotDoc) {
      throw new Error(`Khung giờ không hợp lệ: ${scheduledTimeSlot}`);
    }
    const timeSlotId = timeSlotDoc._id;

    // 2. Lấy phiếu khám cũ
    const oldExam = await MedicalExamination.findById(examinationId).session(
      session
    );
    if (!oldExam) {
      throw new Error("Không tìm thấy phiếu khám");
    }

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

    // 4. Xác định ObjectId slot cũ
    let oldTimeSlotId: mongoose.Types.ObjectId | null = null;
    if (typeof oldExam.scheduledTimeSlot === "string") {
      const oldTimeSlotDoc = await TimeSlot.findOne({
        timeRange: oldExam.scheduledTimeSlot,
      });
      if (oldTimeSlotDoc) {
        oldTimeSlotId = oldTimeSlotDoc._id;
      }
    } else {
      oldTimeSlotId = oldExam.scheduledTimeSlot as mongoose.Types.ObjectId;
    }

    // 5. Giải phóng slot cũ
    if (oldTimeSlotId) {
      const oldDate = new Date(oldExam.scheduledDate);
      oldDate.setHours(0, 0, 0, 0);
      await WorkSchedule.updateOne(
        {
          doctorId: oldExam.doctorId,
          date: oldDate,
          "slots.timeSlotId": oldTimeSlotId,
        },
        { $set: { "slots.$.status": "available" } },
        { session }
      );
    }

    // 6. Đặt slot mới
    const res = await WorkSchedule.updateOne(
      {
        doctorId,
        date: parsedDate,
        "slots.timeSlotId": timeSlotId,
        "slots.status": "available",
      },
      { $set: { "slots.$.status": "booked" } },
      { session }
    );

    if (res.modifiedCount === 0) {
      throw new Error("Slot mới không còn trống hoặc không hợp lệ");
    }

    // 7. Cập nhật phiếu khám (lưu chuỗi giờ, không lưu ObjectId)
    const updatedExam = await MedicalExamination.findByIdAndUpdate(
      examinationId,
      {
        doctorId,
        departmentId,
        scheduledDate: parsedDate,
        scheduledTimeSlot, // lưu lại chuỗi giờ
        reasonForVisit,
        consultationType,
      },
      { new: true, session }
    );

    await session.commitTransaction();
    return updatedExam;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const cancelMedicalExamination = async (examId: string) => {
  // 1. Kiểm tra id hợp lệ
  if (!mongoose.Types.ObjectId.isValid(examId)) {
    throw new Error("Invalid medical examination id");
  }

  // 2. Tìm phiếu khám
  const exam = await MedicalExamination.findById(examId);
  if (!exam) {
    throw new Error("Medical examination not found");
  }

  // 3. Kiểm tra hạn hủy: phải hủy trước 12 giờ so với giờ khám
  if (exam.scheduledDate) {
    const deadline = new Date(exam.scheduledDate);
    deadline.setHours(deadline.getHours() - 12);

    if (new Date() > deadline) {
      throw new Error(
        "Không thể hủy phiếu khám vì đã quá hạn 12 giờ trước giờ khám"
      );
    }
  }

  // 4. Cập nhật trạng thái phiếu khám
  exam.status = "cancelled";
  await exam.save();

  // 5. Cập nhật lại trạng thái lịch làm việc của bác sĩ (mở slot ra nếu có)
  if (exam.doctorId && exam.scheduledDate && exam.scheduledTimeSlot) {
    const workSchedule = await WorkSchedule.findOne({
      doctorId: exam.doctorId,
      date: exam.scheduledDate,
    });

    if (workSchedule) {
      const slot = workSchedule.slots.find(
        (s) => s.timeSlotId?.toString() === exam.scheduledTimeSlot.toString()
      );

      if (slot && slot.status === "booked") {
        slot.status = "available";
        slot.examinationIds = slot.examinationIds.filter(
          (id) => id.toString() !== examId.toString()
        );
        await workSchedule.save();
      }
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

const updateStatusMedicalExamination = async (id: string, status: string) => {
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
  return await medicalExamination.save();
};

const updateResultMedicalExamination = async (
  id: string,
  result: {
    passMedicalHistory: string;
    diagnosis: string;
    conclusion: string;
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

  // Cập nhật thông tin cơ bản
  medicalExam.passMedicalHistory = result.passMedicalHistory;
  medicalExam.diagnosis = result.diagnosis;
  medicalExam.conclusion = result.conclusion;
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

  // Kiểm tra và xử lý đơn thuốc cũ
  if (medicalExam.prescriptionId) {
    const oldPrescription = await Prescription.findById(
      medicalExam.prescriptionId
    );

    if (oldPrescription) {
      // Nếu đơn đã phát thì không cho cập nhật nữa
      if (
        ["DISPENSED", "OUT_OF_STOCK", "REPLACED"].includes(
          oldPrescription.status
        )
      ) {
        throw new Error(
          "Đơn thuốc đã được phát/đang xử lý, không thể cập nhật"
        );
      }

      // Nếu còn ở trạng thái chờ thì xoá đi và tạo lại
      await PrescriptionItem.deleteMany({
        _id: { $in: oldPrescription.items },
      });
      await Prescription.findByIdAndDelete(oldPrescription._id);
    }

    medicalExam.prescriptionId = undefined;
  }

  // Tạo Prescription mới nếu có item
  if (result.prescriptionItems && result.prescriptionItems.length > 0) {
    const prescriptionItemIds = [];
    let totalPrice = 0;

    for (const item of result.prescriptionItems) {
      const med = await Medication.findById(item.medicationId);
      if (!med)
        throw new Error(`Không tìm thấy thuốc ID: ${item.medicationId}`);

      const quantity = item.frequency * item.duration;
      const newItem = await PrescriptionItem.create({
        medication: med._id,
        dosage: item.dosage,
        frequency: item.frequency,
        duration: item.duration,
        quantity,
        instructions: item.instructions || "",
        price: med.salePrice,
        subTotal: med.salePrice * quantity,
      });

      totalPrice += newItem.subTotal;
      prescriptionItemIds.push(newItem._id);
    }

    const newPrescription = await Prescription.create({
      medicalExaminationId: medicalExam._id,
      doctorId: medicalExam.doctorId, // Lấy từ phiếu khám
      patientId: medicalExam.patientId, // Lấy từ phiếu khám
      items: prescriptionItemIds,
      totalPrice,
      status: "WAITING_FOR_DISPENSE",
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
          select: "name unit usage ingredient price",
        },
      },
    })
    .lean();
};

// tạo chỉ định lâm sàng
const createClinicalOrders = async ({
  appointmentId,
  xetNghiem,
  chanDoanHinhAnh,
}) => {
  const medicalExam = await MedicalExamination.findById(appointmentId);
  if (!medicalExam) throw new Error("Không tìm thấy phiếu khám");

  // --- Tạo phiếu xét nghiệm ---
  let phieuXetNghiemDoc = null;
  if (xetNghiem?.length) {
    const count = await LaboratoryTestRecord.countDocuments();
    const nextSTT = count + 1;

    phieuXetNghiemDoc = await LaboratoryTestRecord.create({
      medicalExaminationId: appointmentId,
      patientId: medicalExam.patientId,
      orderingDoctorId: medicalExam.doctorId,
      sequenceNumber: nextSTT,
      testItems: xetNghiem.map((x) => ({
        laboratoryTestCategoryId: x.id,
        name: x.name,
        group: x.group,
        unit: x.unit,
        referenceValue: x.referenceValue,
      })),
    });

    medicalExam.phieuXetNghiemIds.push(phieuXetNghiemDoc._id);
  }

  // --- Tạo phiếu chẩn đoán hình ảnh ---
  let phieuChanDoanDoc = null;
  if (chanDoanHinhAnh?.length) {
    phieuChanDoanDoc = await ImagingDiagnosticForm.create({
      medicalExaminationId: appointmentId,
      patientId: medicalExam.patientId,
      orderingDoctorId: medicalExam.doctorId,
      imagingOrderList: chanDoanHinhAnh.map((c) => ({
        imagingCategoryId: c.id,
      })),
    });

    medicalExam.phieuChanDoanHinhAnhIds.push(phieuChanDoanDoc._id);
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
  let Model;
  let updateField: any;

  if (type === "kham_benh") {
    Model = MedicalExamination;
    updateField = { paymentStatus: status };
  } else if (type === "xet_nghiem") {
    Model = LaboratoryTestRecord;
    updateField = { trangThaiThanhToan: status };
  } else if (type === "chan_doan_hinh_anh") {
    Model = ImagingDiagnosticForm;
    updateField = { trangThaiThanhToan: status };
  } else {
    throw new Error("Loại phiếu không hợp lệ");
  }

  const updated = await Model.findByIdAndUpdate(id, updateField, { new: true });
  return updated;
};
export {
  findAllMedicalExaminations,
  findMedicalExaminationByDoctorID,
  findMedicalExaminationById,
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
};
