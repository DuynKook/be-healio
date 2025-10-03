import LaboratoryTestRecord from "models/LaboratoryTestRecord";
import LaboratoryTestItem from "models/LaboratoryTestItem";
import MedicalExamination from "models/MedicalExaminations";
import { updateLaboratoryTestItemResult } from "services/laboratoryTestItem/laboratoryTestItem.service";

const populateOptions = [
  {
    path: "medicalExamination",
    select:
      "examinationCode patientId patientProfileId doctorId diagnosis scheduledDate",
    populate: [
      {
        path: "patientProfileId",
        select:
          "fullName dateOfBirth gender address phoneNumber identityNumber occupation email insuranceNumber",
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

  // return LaboratoryTestRecord.find()
  //   .populate(populateOptions)
  //   .where("_id")
  //   .in(
  //     (
  //       await MedicalExamination.findById(medicalExaminationId)
  //         .select("labTestOrders")
  //         .lean()
  //     )?.labTestOrders || []
  //   )
  //   .sort({ createdAt: -1 });
  return LaboratoryTestRecord.find({ medicalExaminationId })
    .populate(populateOptions)
    .sort({ createdAt: -1 })
    .lean();
};

const createLaboratoryTestRecord = async (
  appointmentId: string,
  xetNghiem: { id: string }[]
) => {
  const count = await LaboratoryTestRecord.countDocuments({
    medicalExaminationId: appointmentId,
  });
  const nextSTT = count + 1;

  const phieuXetNghiemDoc = await LaboratoryTestRecord.create({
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

  return phieuXetNghiemDoc;
};

const updateLaboratoryTestRecord = async (
  recordId: string,
  testItemsResults: Array<any>,
  userId: string,
  facilityId?: string,
  equipmentId?: string
) => {
  //Cập nhật từng kết quả item
  const updates = testItemsResults.map((item) =>
    updateLaboratoryTestItemResult(
      item._id,
      {
        result: item.result,
        note: item.note,
        attachments: item.attachments,
      },
      userId
    )
  );
  await Promise.all(updates);

  //Đánh dấu phiếu hoàn thành
  return await LaboratoryTestRecord.findByIdAndUpdate(
    recordId,
    {
      status: "completed",
      resultDate: new Date(),
      facilityId,
      equipmentId,
    },
    { new: true }
  ).populate(populateOptions);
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

const updateLaboratoryTestPaymentStatus = async (
  id: string,
  status: string
) => {
  const validStatuses = [
    "pending",
    "partial",
    "paid",
    "refunded",
    "failed",
    "cancelled",
  ];
  if (!validStatuses.includes(status))
    throw new Error("Trạng thái thanh toán không hợp lệ");

  const updated = await LaboratoryTestRecord.findByIdAndUpdate(
    id,
    { paymentStatus: status },
    { new: true }
  );

  if (!updated)
    throw new Error("Không tìm thấy phiếu xét nghiệm hoặc cập nhật thất bại");
  return updated;
};

export {
  findAllLaboratoryTestRecords,
  findLaboratoryTestRecordById,
  findLaboratoryTestRecordByMedicalExamination,
  createLaboratoryTestRecord,
  updateLaboratoryTestRecord,
  updateLaboratoryTestRecordStatus,
  updateLaboratoryTestPaymentStatus,
};
