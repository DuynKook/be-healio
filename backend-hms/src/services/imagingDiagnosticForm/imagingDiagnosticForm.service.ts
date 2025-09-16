import ImagingDiagnosticForm from "models/ImagingDiagnosticForm";

const populateOptions = [
  {
    path: "medicalExaminationId",
    select: "patientId doctorId diagnosis scheduledDate",
    populate: [
      { path: "patientId", select: "fullName dateOfBirth gender address" },
      { path: "doctorId", select: "fullName" },
    ],
  },
  { path: "equipmentId", select: "name type" },
  { path: "facilityId", select: "name type location" },
];

const findAllImagingDiagnosticForms = async () => {
  return await ImagingDiagnosticForm.find()
    .populate(populateOptions)
    .sort({ createdAt: -1 })
    .lean();
};

const findImagingDiagnosticFormById = async (id: string) => {
  return await ImagingDiagnosticForm.findById(id).populate(populateOptions);
};

const findImagingDiagnosticFormsByMedicalExaminationId = async (
  medicalExaminationId: string
) => {
  return ImagingDiagnosticForm.find({ medicalExaminationId })
    .populate(populateOptions)
    .populate({
      path: "imagingItems",
      populate: { path: "imagingCategoryId", select: "name modality bodyPart" },
    });
};

const createImagingDiagnosticForm = async (dto: any) => {
  const form = new ImagingDiagnosticForm(dto);
  return await form.save();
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
