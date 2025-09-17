import LaboratoryTestRecord from "models/LaboratoryTestRecord";
import LaboratoryTestItem from "models/LaboratoryTestItem";
import MedicalExamination from "models/MedicalExaminations";

const populateOptions = [
  {
    path: "medicalExamination",
    select: "examinationCode patientId doctorId diagnosis scheduledDate",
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

const findLaboratoryTestRecordById = async (id: string) => {
  return await LaboratoryTestRecord.findById(id)
    .populate(populateOptions)
    .lean();
};

const findLaboratoryTestRecordByMedicalExamination = async (
  medicalExaminationId: string
) => {
  if (!medicalExaminationId) throw new Error("medicalExaminationId bắt buộc");

  return LaboratoryTestRecord.find()
    .populate(populateOptions)
    .where("_id")
    .in(
      (
        await MedicalExamination.findById(medicalExaminationId)
          .select("labTestOrders")
          .lean()
      )?.labTestOrders || []
    )
    .sort({ createdAt: -1 });
};

const createLaboratoryTestRecord = async (dto: any) => {
  const record = await LaboratoryTestRecord.create(dto);

  if (dto.testItems?.length) {
    const items = dto.testItems.map((x) => ({
      laboratoryTestRecordId: record._id,
      laboratoryTestCategoryId: x.categoryId,
      result: null,
      note: "",
    }));
    await LaboratoryTestItem.insertMany(items);
  }

  await MedicalExamination.findByIdAndUpdate(dto.medicalExaminationId, {
    $push: { labTestOrders: record._id },
  });

  return record;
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
  const validStatus = ["pending", "in_progress", "completed", "cancelled"];
  if (!validStatus.includes(newStatus)) {
    throw new Error("Trạng thái không hợp lệ");
  }

  return await LaboratoryTestRecord.findByIdAndUpdate(
    id,
    {
      status: newStatus,
      resultDate: newStatus === "completed" ? new Date() : undefined,
    },
    { new: true }
  ).populate(populateOptions);
};

const cancelLaboratoryTestRecord = async (id: string) => {
  const record = await LaboratoryTestRecord.findById(id);
  if (!record) return null;
  record.status = "cancelled";
  return await record.save();
};

export {
  findAllLaboratoryTestRecords,
  findLaboratoryTestRecordById,
  findLaboratoryTestRecordByMedicalExamination,
  createLaboratoryTestRecord,
  updateLaboratoryTestRecord,
  updateLaboratoryTestRecordStatus,
  cancelLaboratoryTestRecord,
};
