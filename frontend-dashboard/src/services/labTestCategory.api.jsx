import axios from "utils/axios-customize";

// Get token
const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const fetchLabTestCategory = () => {
  return axios.get(`/api/labTestCategory/`, getAuthHeader());
};

const createLabTestCategory = (payload) => {
  return axios.post(`/api/labTestCategory/`, payload, getAuthHeader());
};

const updateLabTestCategory = (id, payload) => {
  return axios.put(`/api/labTestCategory/${id}`, payload, getAuthHeader());
};

export { fetchLabTestCategory, createLabTestCategory, updateLabTestCategory };
