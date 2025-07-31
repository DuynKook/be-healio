import getConnection from "config/connect.mongo";
import "dotenv/config";

import ChatMessage from "models/ChatMessage";
import MedicalExamination from "models/MedicalExaminations";
import User from "models/Users";

const createMessageService = async (data) => {
  return await ChatMessage.create(data);
};

const getMessagesByDoctorPatientService = async (doctorId, patientId) => {
  // Lấy tất cả appointment giữa doctor–patient
  const appointments = await MedicalExamination.find({
    doctorId,
    patientId,
  }).select("_id");

  const appointmentIds = appointments.map((a) => a._id);

  return await ChatMessage.find({ lichhen_id: { $in: appointmentIds } }).sort({
    thoigian: 1,
  });
};

const getChatListService = async (currentUser) => {
  const userId = currentUser._id;
  const currentRole = currentUser.role;

  // Lấy tất cả appointment theo role
  const filter =
    currentRole === "DOCTOR" ? { doctorId: userId } : { patientId: userId };

  const appointments = await MedicalExamination.find(filter)
    .select("_id doctorId patientId scheduledDate")
    .lean();

  if (!appointments.length) return [];

  // Gom nhóm appointment theo cặp doctor–patient
  const grouped = {};
  for (const app of appointments) {
    const key =
      currentRole === "DOCTOR"
        ? `${app.doctorId}-${app.patientId}`
        : `${app.patientId}-${app.doctorId}`;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(app._id);
  }

  const chatList = [];

  // Với mỗi cặp doctor–patient, lấy tin nhắn cuối cùng
  for (const [key, appIds] of Object.entries(grouped)) {
    const lastMessage = await ChatMessage.find({ lichhen_id: { $in: appIds } })
      .sort({ thoigian: -1 })
      .limit(1);

    if (!lastMessage.length) continue;

    const firstApp = await MedicalExamination.findById(appIds[0]);

    const targetUserId =
      currentRole === "DOCTOR" ? firstApp.patientId : firstApp.doctorId;

    const targetUser = await User.findById(targetUserId)
      .populate("roleId", "roleName")
      .select("fullName avatar roleId")
      .lean();

    chatList.push({
      // đại diện 1 appointmentId (dùng để mở chat)
      appointmentId: firstApp._id,
      doctorId: firstApp.doctorId,
      patientId: firstApp.patientId,
      targetUser: {
        _id: targetUser._id,
        fullName: targetUser.fullName,
        avatar: targetUser.avatar,
      },
      lastMessage: {
        text: lastMessage[0].noidung,
        fileUrl: lastMessage[0].file_url,
        type: lastMessage[0].loaitinnhan,
        time: lastMessage[0].thoigian,
      },
    });
  }

  return chatList;
};

export {
  createMessageService,
  getMessagesByDoctorPatientService,
  getChatListService,
};
