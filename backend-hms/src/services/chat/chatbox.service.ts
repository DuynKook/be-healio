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

  return await ChatMessage.find({ appointment_id: { $in: appointmentIds } }).sort({
    timestamp: 1,
  });
};

const getChatListService = async (currentUser) => {
  const userId = currentUser._id;
  const currentRole = currentUser.role;

  // Lấy tất cả appointment theo role
  const filter =
    currentRole === "Doctor" ? { doctorId: userId } : { patientId: userId };

  const appointments = await MedicalExamination.find(filter)
    .select("_id doctorId patientId scheduledDate")
    .lean();

  if (!appointments.length) return [];

  // Gom nhóm appointment theo cặp doctor–patient
  const grouped = {};
  for (const app of appointments) {
    const key =
      currentRole === "Doctor"
        ? `${app.doctorId}-${app.patientId}`
        : `${app.patientId}-${app.doctorId}`;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(app._id);
  }

  const chatList = [];

  // Với mỗi cặp doctor–patient, lấy tin nhắn cuối cùng
  for (const [key, appIds] of Object.entries(grouped)) {
    const lastMessage = await ChatMessage.find({ appointment_id: { $in: appIds } })
      .sort({ timestamp: -1 })
      .limit(1);

    if (!lastMessage.length) continue;

    const firstApp = await MedicalExamination.findById(appIds[0]);

    const targetUserId =
      currentRole === "Doctor" ? firstApp.patientId : firstApp.doctorId;

    const targetUser = await User.findById(targetUserId)
      .populate("roleId", "roleName")
      .select("fullName avatar roleId")
      .lean();

    chatList.push({
      appointmentId: firstApp._id,
      doctorId: firstApp.doctorId,
      patientId: firstApp.patientId,
      targetUser: {
        _id: targetUser._id,
        fullName: targetUser.fullName,
        avatar: targetUser.avatar,
      },
      lastMessage: {
        text: lastMessage[0].content,
        fileUrl: lastMessage[0].file_url,
        type: lastMessage[0].message_type,
        time: lastMessage[0].timestamp,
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
