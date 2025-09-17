import LaboratoryTestRecord from "models/LaboratoryTestRecord";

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
  {
    path: "testItems",
    populate: {
      path: "laboratoryTestCategoryId",
      select: "group name unit referenceRange price",
    },
  },
];

const findAllLaboratoryTestRecords = async () => {
  return await LaboratoryTestRecord.find()
    .populate(populateOptions)
    .sort({ createdAt: -1 })
    .lean();
};

const createLaboratoryTestRecord = async (dto: any) => {
  const rec = new LaboratoryTestRecord(dto);
  return await rec.save();
};

const updateLaboratoryTestRecord = async (id: string, dto: any) => {
  return await LaboratoryTestRecord.findByIdAndUpdate(id, dto, {
    new: true,
  }).populate(populateOptions);
};

const updateLaboratoryTestRecordStatus = async (
  id: string,
  newStatus: string
) => {
  return await LaboratoryTestRecord.findByIdAndUpdate(
    id,
    {
      status: newStatus,
      resultDate: newStatus === "completed" ? new Date() : undefined,
    },
    { new: true }
  ).populate(populateOptions);
};

const findLaboratoryTestRecordByMedicalExamination = async (
  medicalExaminationId: string
) => {
  if (!medicalExaminationId) throw new Error("medicalExaminationId bắt buộc");

  return LaboratoryTestRecord.find({ medicalExaminationId })
    .populate({
      path: "medicalExaminationId",
      select: "patientId doctorId",
      populate: [
        { path: "patientId", select: "fullName dateOfBirth address" },
        { path: "doctorId", select: "fullName" },
      ],
    })
    .populate({
      path: "testItems", 
      populate: { path: "laboratoryTestCategoryId", select: "name unit" },
    })
    .sort({ orderDate: -1 });
};

export {
  findAllLaboratoryTestRecords,
  createLaboratoryTestRecord,
  updateLaboratoryTestRecord,
  updateLaboratoryTestRecordStatus,
  findLaboratoryTestRecordByMedicalExamination,
};
