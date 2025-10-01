import ImagingDiagnosticForm from "models/ImagingDiagnosticForm";
import ImagingDiagnosticItem from "models/ImagingDiagnosticItem";
import MedicalExamination from "models/MedicalExaminations";
import { updateItemResult } from "services/imagingDiagnosticItem/imagingDiagnosticItem.service";

const populateOptions = [
  {
    path: "medicalExamination",
    select: "examinationCode patientId patientProfileId doctorId diagnosis scheduledDate",
    populate: [
      {
        path: "patientProfileId",
        select: "fullName dateOfBirth gender address phoneNumber identityNumber occupation email insuranceNumber",
      },
      { path: "doctorId", select: "fullName specialty" },
    ],
  },
  { path: "equipmentId", select: "name type" },
  { path: "facilityId", select: "name type location" },
  {
    path: "imagingItems",
    populate: { path: "imagingCategoryId", select: "name modality bodyPart price" },
  },
];

const findAllImagingDiagnosticForms = async () => {
  return await ImagingDiagnosticForm.find()
    .populate(populateOptions)
    .sort({ createdAt: -1 })
    .lean();
};

const findImagingDiagnosticFormById = async (id: string) => {
  return await ImagingDiagnosticForm.findById(id)
    .populate(populateOptions)
    .lean();
};

const findImagingDiagnosticFormsByMedicalExaminationId = async (
  medicalExaminationId: string
) => {
  const imagingIds =
    (
      await MedicalExamination.findById(medicalExaminationId)
        .select("imagingOrders")
        .lean()
    )?.imagingOrders || [];

  return ImagingDiagnosticForm.find()
    .where("_id")
    .in(imagingIds)
    .populate(populateOptions)
    .lean();
};

const createImagingDiagnosticForm = async (
  appointmentId: string,
  chanDoanHinhAnh: { id: string }[]
) => {
  const count = await ImagingDiagnosticForm.countDocuments({
    medicalExaminationId: appointmentId,
  });
  const nextSTT = count + 1;

  const phieuChanDoanDoc = await ImagingDiagnosticForm.create({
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

  return phieuChanDoanDoc;
};

const updateImagingDiagnosticForm = async (
  formId: string, 
  formItemsResults: Array<any>,
  userId: string,
  facilityId?: string,
  equipmentId?: string
) => {
  const updates = formItemsResults.map(item =>
      updateItemResult(
        item._id,
        {
          result: item.result,
          conclusion: item.conclusion,
          clinicalDiagnosis: item.clinicalDiagnosis,
          images: item.images,
          attachments: item.attachments
        },
        userId
      )
    );
    await Promise.all(updates);
  return await ImagingDiagnosticForm.findByIdAndUpdate(
    formId, 
    { 
      status: "completed", 
      resultDate: new Date(),
      facilityId,
      equipmentId,
    },
    { new: true }
  ).populate(populateOptions);
};

const deleteImagingDiagnosticForm = async (id: string) => {
  const form = await ImagingDiagnosticForm.findById(id);
  if (!form) return null;
  form.status = "cancelled";
  return await form.save();
};

const updateImagingDiagnosticFormStatus = async (
  id: string,
  newStatus: string
) => {
  const validStatus = ["pending", "in_progress", "completed", "cancelled"];
  if (!validStatus.includes(newStatus)) {
    throw new Error("Trạng thái không hợp lệ");
  }
  return await ImagingDiagnosticForm.findByIdAndUpdate(
    id,
    { status: newStatus },
    { new: true }
  ).populate(populateOptions);
};

const updateImagingDiagnosticPaymentStatus = async (id: string, status: string) => {
  const validStatuses = ["pending", "partial", "paid", "refunded", "failed", "cancelled"];
  if (!validStatuses.includes(status)) throw new Error("Trạng thái thanh toán không hợp lệ");

  const updated = await ImagingDiagnosticForm.findByIdAndUpdate(
    id,
    { paymentStatus: status },
    { new: true }
  );

  if (!updated) throw new Error("Không tìm thấy phiếu CĐHA hoặc cập nhật thất bại");
  return updated;
};

export {
  findAllImagingDiagnosticForms,
  findImagingDiagnosticFormById,
  findImagingDiagnosticFormsByMedicalExaminationId,
  createImagingDiagnosticForm,
  updateImagingDiagnosticForm,
  deleteImagingDiagnosticForm,
  updateImagingDiagnosticFormStatus,
  updateImagingDiagnosticPaymentStatus,
};
