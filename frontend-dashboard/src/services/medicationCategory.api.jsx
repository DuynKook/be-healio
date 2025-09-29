import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const fetchListMedicationCategory = () => {
  return axios.get("/api/medication-categories", getAuthHeader());
};

const createMedicationCategory = (data) => {
  return axios.post("/api/medication-categories", data, getAuthHeader());
};

const updateMedicationCategory = (id, data) => {
  return axios.put(`/api/medication-categories/${id}`, data, getAuthHeader());
};

const deleteMedicationCategory = (id) => {
  return axios.delete(`/api/medication-categories/${id}`, getAuthHeader());
};

export {
  fetchListMedicationCategory,
  createMedicationCategory,
  updateMedicationCategory,
  deleteMedicationCategory,
};
