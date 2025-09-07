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

// CHUYÊN KHOA //
const fetchAllDepartments = () => {
  return axios.get(`/api/public/get-all-departments`);
};

const fetchDepartmentByID = (id) => {
  return axios.get(`/api/public/get-department/${id}`);
};

// BÁC SĨ //
const fetchAllDoctor = async () => {
  return axios.get(`/api/public/get-all-doctors`);
};

const fetchDoctorByDepartment = (id) => {
  const URL_BACKEND = `/api/public/get-doctors-by-deptID/${id}`;
  return axios.get(URL_BACKEND);
};

const getWorkScheduleByDoctor = (id) => {
  const URL_BACKEND = `/api/public/get-work-schedule-by-doctorID/${id}`;
  return axios.get(URL_BACKEND);
};

const handleCreateAppointment = (payload) => {
  return axios.post("/api/patient/create-medical-examination", payload);
};

const createVnpayPaymentUrl = (maLichKham, amount, tenNguoiDung) => {
  return axios.post("/api/payment/create-url", {
    maLichKham,
    amount,
    tenNguoiDung,
  });
};

const handleCreatePayment = (data) => {
  return axios.post("/api/payment/create-payment", data, getAuthHeader());
};
// const getPaymentNotification = (data) => {
//   return axios.post(`/api/payment.php?action=notify`, data);
// };

const updatePaymentStatus = (id, status) => {
  return axios.put(
    `/api/patient/update-status-payment`,
    { id, status },
    getAuthHeader()
  );
};

const sendAppointmentConfirmationEmail = async (payload) => {
  return axios.post("/api/email/confirm-appointment", payload);
};

const handleCheckPaymentExist = (maLichKham) => {
  return axios.get(
    `/api/payment/check-payment-exist/${maLichKham}`,
    getAuthHeader()
  );
};
const fetchPriceList = () => {
  return axios.get(`/api/public/get-price-list`);
};

const fetchPriceByDepartment = (departmentId) => {
  return axios.get(`/api/public/get-price-by-department/${departmentId}`);
};
const fetchAllArticles = () => {
  return axios.get(`/api/public/get-list-articles`);
};

const findPatientProfilesByUserID = (userId) => {
  return axios.get(
    `/api/patient/get-profile-patient-by-user/${userId}`,
    getAuthHeader()
  );
};

const updatePatientProfile = (data) => {
  return axios.put(
    `/api/patient/update-profile-patient`,
    data,
    getAuthHeader()
  );
};

const createPatientProfile = (data) => {
  return axios.post(
    `/api/patient/create-profile-patient`,
    data,
    getAuthHeader()
  );
};

const getMedicalExaminationsByPatientId = (patientId) => {
  return axios.get(
    `/api/patient/get-medical-examination/${patientId}`,
    getAuthHeader()
  );
};

const fectchMedicalExaminationById = (id) => {
  return axios.get(`/api/patient/get-medical-examination-by-id/${id}`, getAuthHeader());
};
const handleSearchOption = async (value) => {
  return axios.get(`/api/public/search?keyword=${encodeURIComponent(value)}`);
};

const getWorkScheduleByDates = (doctorId, date) => {
  return axios.get(`/api/patient/view-work-schedule/${doctorId}/${date}`);
};

const fetchPatientProfiles = (id) => {
  return axios.get(`/api/patient/get-profile-patient-by-user/${id}`, getAuthHeader());
};

const fetchPatientProfilesById = (id) => {
  return axios.get(`/api/patient/get-profile-patient/${id}`, getAuthHeader());
}

const getAvailableDates = (doctorId, consultationType) =>
  axios.get(`/api/patient/available-dates`, {
    params: { doctorId, consultationType }
  });

const getAvailableTimeSlots = (doctorId, date, consultationType) =>
  axios.get(`/api/patient/available-slots`, {
    params: { doctorId, date, consultationType }
  });

const updateMedicalExamination = async (id, payload) => {
  return axios.put(`/api/patient/update-medical-examination/${id}`, payload);
};

const cancelMedicalExamination = async (id) => {
  try {
    const response = await axios.put(`/api/patient/cancel-medical-examination/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error canceling medical examination:", error);
    throw error;
  }
};

const fetchTestsByMedicalExamination = async (medicalExaminationId) => {
  return axios.get(
    `/api/ktvxetnghiem/lay-phieu-xet-nghiem/${medicalExaminationId}`,
    getAuthHeader()
  );
};

const fetchChat = async() => {
  return axios.get(
    `/api/chatbot/chat`
  );
};

const createMomoPaymentUrl = async (maLichKham, amount, tenNguoiDung) => {
  return axios.post("/api/payment/create-url-momo", {
    maLichKham,
    amount,
    tenNguoiDung
  });
};

export {
  fetchAllDoctor,
  fetchDoctorByDepartment,
  getWorkScheduleByDoctor,
  handleCreateAppointment,
  createVnpayPaymentUrl,
  fetchAllDepartments,
  fetchDepartmentByID,
  fetchPriceList,
  fetchAllArticles,
  handleCreatePayment,
  updatePaymentStatus,
  sendAppointmentConfirmationEmail,
  handleCheckPaymentExist,
  fetchPriceByDepartment,
  findPatientProfilesByUserID,
  updatePatientProfile,
  createPatientProfile,
  getMedicalExaminationsByPatientId,
  handleSearchOption,
  getWorkScheduleByDates,
  fetchPatientProfiles,
  fetchPatientProfilesById,
  fectchMedicalExaminationById,
  getAvailableDates,
  getAvailableTimeSlots,
  updateMedicalExamination,
  cancelMedicalExamination,
  fetchTestsByMedicalExamination,
  fetchChat,
  createMomoPaymentUrl,
};
