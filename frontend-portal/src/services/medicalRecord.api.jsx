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

// Tạo phiếu khám
const handleCreateAppointment = (payload) => {
  return axios.post(
    "/api/medicalExamination/create-medical-examinations",
    payload,
    getAuthHeader()
  );
};

// Cập nhật trạng thái thanh toán
const updatePaymentStatus = (id, status) => {
  return axios.put(
    `/api/medicalExamination/update-payment-status/${id}`,
    { status },
    getAuthHeader()
  );
};

// Lấy danh sách phiếu khám theo bệnh nhân
const getMedicalExaminationsByPatientId = (patientId) => {
  return axios.get(
    `/api/medicalExamination/get-medical-examinations/patient/${patientId}`,
    getAuthHeader()
  );
};

// Lấy chi tiết phiếu khám theo ID
const fetchMedicalExaminationById = (id) => {
  return axios.get(
    `/api/medicalExamination/get-medical-examinations/${id}`,
    getAuthHeader()
  );
};

// Cập nhật phiếu khám
const updateMedicalExamination = (id, payload) => {
  return axios.put(
    `/api/medicalExamination/update-medical-examinations/${id}`,
    payload,
    getAuthHeader()
  );
};

// Hủy phiếu khám
const cancelMedicalExamination = (id) => {
  return axios.put(
    `/api/medicalExamination/cancel-medical-examinations/${id}`,
    {},
    getAuthHeader()
  );
};

export {
  handleCreateAppointment,
  updatePaymentStatus,
  getMedicalExaminationsByPatientId,
  fetchMedicalExaminationById,
  updateMedicalExamination,
  cancelMedicalExamination,
};
