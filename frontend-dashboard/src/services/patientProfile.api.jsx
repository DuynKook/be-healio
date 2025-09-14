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

const fetchAllPatientProfiles = () => {
  return axios.get(`/api/patient-profiles/`, getAuthHeader());
};

const fetchPatientProfilesByID = (id) => {
  return axios.get(`/api/patient/get-profile-patient/${id}`, getAuthHeader());
};
export { fetchAllPatientProfiles, fetchPatientProfilesByID };
