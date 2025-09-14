import getConnection from "config/connect.mongo";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import PatientProfile from "models/PatientProfile";
import MedicalExamination from "models/MedicalExaminations";
import WorkSchedule from "models/WorkSchedules";
import MedicalSpecialty from "models/MedicalSpecialty";
import Position from "models/Position";
import TimeSlot from "models/TimeSlot";
import Prescription from "models/Prescription";
import PrescriptionItem from "models/PrescriptionItem";
import Medication from "models/Medication";
import LaboratoryTestRecord from "models/LaboratoryTestRecord";
import ImagingDiagnosticForm from "models/ImagingDiagnosticForm";

const findMedicalExaminationByPatientID = async (patientId: string) => {
  return await MedicalExamination.find({ patientId })
    .populate(
      "patientProfileId",
      "fullName email phoneNumber address dayOfBirth"
    )
    .populate("doctorId", "fullName email")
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

const findMedicalExaminationByID = async (id: string) => {
  return await MedicalExamination.findById(id)
    .populate(
      "patientProfileId",
      "fullName email phoneNumber address dateOfBirth"
    )
    .populate("doctorId", "fullName email")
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
    pastMedicalHistory: string;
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
  medicalExam.pastMedicalHistory = result.pastMedicalHistory;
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

const getListDepartment = async () => {
  return await MedicalSpecialty.find().lean();
};

const getPhieuXetNghiemByMedicalId = async (medicalId: string) => {
  return await LaboratoryTestRecord.find({ medicalId });
};

const taoChiDinhCanLamSang = async ({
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

export {
  findMedicalExaminationByPatientID,
  findMedicalExaminationByDoctorID,
  findMedicalExaminationByID,
  updateStatusMedicalExamination,
  updateResultMedicalExamination,
  getListDepartment,
  getPhieuXetNghiemByMedicalId,
  taoChiDinhCanLamSang,
};
