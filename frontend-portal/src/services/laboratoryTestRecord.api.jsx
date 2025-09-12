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

const fetchTestsByMedicalExamination = async (medicalExaminationId) => {
  return axios.get(
    `/api/laboratoryTestRecord/get-laboratoryTestRecord/${medicalExaminationId}`,
    getAuthHeader()
  );
};

export { fetchTestsByMedicalExamination };
