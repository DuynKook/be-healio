import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// --- Bác sĩ ---
const getDanhSachBenhNhanByKhoa = (departmentId) => {
  return axios.get(
    `/api/medicalExamination/get-patient-specialty/${departmentId}`,
    getAuthHeader()
  );
};

const fetchAllLichHen = () => {
  return axios.get(
    `/api/medicalExamination/get-all-medical-examinations`,
    getAuthHeader()
  );
};

const fetchMedicalExaminationsByDoctor = (doctorId) => {
  return axios.get(
    `/api/medicalExamination/get-medical-examinations/doctor/${doctorId}`,
    getAuthHeader()
  );
};

const fetchMedicalExaminationById = (id) => {
  return axios.get(
    `/api/medicalExamination/get-medical-examinations/${id}`,
    getAuthHeader()
  );
};

const updateMedicalExaminationStatus = (id, status) => {
  return axios.put(
    `/api/medicalExamination/update-medical-examination-status/${id}`,
    { status },
    getAuthHeader()
  );
};

const updateMedicalExaminationResult = (id, result) => {
  return axios.put(
    `/api/medicalExamination/update-medical-examination-result/${id}`,
    { result },
    getAuthHeader()
  );
};

const guiChiDinhCanLamSang = (payload) => {
  return axios.post(
    `/api/medicalExamination/create-clinical-orders`,
    payload,
    getAuthHeader()
  );
};
// --- Bệnh nhân ---
const fetchMedicalExaminationsByPatient = (patientId) => {
  return axios.get(
    `/api/medicalExamination/get-medical-examinations/patient/${patientId}`,
    getAuthHeader()
  );
};

const handleCreateAppointment = (payload) => {
  return axios.post(
    "/api/medicalExamination/create-medical-examinations",
    payload,
    getAuthHeader()
  );
};

const xacNhanThanhToan = (id, status) => {
  return axios.put(
    `/api/medicalExamination/update-payment-status/${id}`,
    { status },
    getAuthHeader()
  );
};

const handleUpdateRecordPaymentStatus = (id, status) => {
  return axios.post(
    `/api/medicalExamination/update-record-payment-status`,
    { id, status },
    getAuthHeader()
  );
};

export {
  getAuthHeader,
  getDanhSachBenhNhanByKhoa,
  fetchAllLichHen,
  fetchMedicalExaminationsByDoctor,
  fetchMedicalExaminationsByPatient,
  fetchMedicalExaminationById,
  updateMedicalExaminationStatus,
  updateMedicalExaminationResult,
  guiChiDinhCanLamSang,
  handleCreateAppointment,
  xacNhanThanhToan,
  handleUpdateRecordPaymentStatus,
};
