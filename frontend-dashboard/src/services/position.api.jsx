import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const fetchAllPositons = () => {
  return axios.get(`/api/positions/`, getAuthHeader());
};

const createPosition = (data) => {
  return axios.post("/api/positions/", data, getAuthHeader());
};

const updatePosition = (_id, data) => {
  return axios.put(`/api/positions/${_id}`, data, getAuthHeader());
};

const deletePosition = (id) => {
  return axios.delete(`/api/positions/${id}`, getAuthHeader());
};

export { fetchAllPositons, createPosition, updatePosition, deletePosition };
