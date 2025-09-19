import ImagingDiagnosticForm from "models/ImagingDiagnosticForm";
import MedicalExamination from "models/MedicalExaminations";

const populateOptions = [
  {
    path: "medicalExamination",
    select: "examinationCode patientId patientProfileId doctorId diagnosis scheduledDate",
    populate: [
      {
        path: "patientProfileId",
        select: "fullName dateOfBirth gender address phoneNumber",
      },
      { path: "doctorId", select: "fullName specialty" },
    ],
  },
  { path: "equipmentId", select: "name type" },
  { path: "facilityId", select: "name type location" },
  {
    path: "imagingItems",
    populate: { path: "imagingCategoryId", select: "name modality bodyPart" },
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

const createImagingDiagnosticForm = async (dto: any) => {
  const form = await ImagingDiagnosticForm.create(dto);

  await MedicalExamination.findByIdAndUpdate(dto.medicalExaminationId, {
    $push: { imagingOrders: form._id },
  });

  return form;
};

const updateImagingDiagnosticForm = async (id: string, dto: any) => {
  return await ImagingDiagnosticForm.findByIdAndUpdate(id, dto, {
    new: true,
  }).populate(populateOptions);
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
  return await ImagingDiagnosticForm.findByIdAndUpdate(
    id,
    { status: newStatus },
    { new: true }
  ).populate(populateOptions);
};

export {
  findAllImagingDiagnosticForms,
  findImagingDiagnosticFormById,
  findImagingDiagnosticFormsByMedicalExaminationId,
  createImagingDiagnosticForm,
  updateImagingDiagnosticForm,
  deleteImagingDiagnosticForm,
  updateImagingDiagnosticFormStatus,
};
