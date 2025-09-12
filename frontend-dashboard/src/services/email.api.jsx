import axios from "utils/axios-customize";

// Hàm lấy token
const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const sendCancellationEmailToPatient = async ({
  email,
  hoTen,
  ngayKham,
  gioKham,
  hinhThucKham,
  tenBacSi,
  khoa,
  diaChi,
  soThuTu,
  lyDoHuy,
}) => {
  return axios.post(
    "/api/email/cancel-appointment",
    {
      email,
      hoTen,
      ngayKham,
      gioKham,
      hinhThucKham,
      tenBacSi,
      khoa,
      diaChi,
      soThuTu,
      lyDoHuy,
    },
    getAuthHeader()
  );
};

const sendEmailSchedule = (data) => {
  return axios.post("/api/email/send-schedule", data, getAuthHeader());
};

const sendAppointmentConfirmationEmail = async (payload) => {
  return axios.post("/api/email/confirm-appointment", payload);
};

const sendEmailResultAppointment = async (payload) => {
  return axios.post(
    "/api/email/send-examination-result",
    payload,
    getAuthHeader()
  );
};

// ==================== EXPORT ====================
export {
  sendCancellationEmailToPatient,
  sendEmailSchedule,
  sendAppointmentConfirmationEmail,
  sendEmailResultAppointment,
};
