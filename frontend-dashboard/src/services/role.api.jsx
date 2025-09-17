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

const fetchAllRole = async () => {
  return axios.get(`/api/roles/`, getAuthHeader());
};

const createRoles = (data) => {
  return axios.post("/api/roles/", data, getAuthHeader());
};

const updateRoles = (_id, data) => {
  return axios.put(`/api/roles/${_id}`, data, getAuthHeader());
};

const deleteRoles = (id) => {
  return axios.delete(`/api/roles/${id}`, getAuthHeader());
};

const searchRoles = (keyword) => {
  return axios.get(
    `/api/roles/search?keyword=${encodeURIComponent(keyword)}`,
    getAuthHeader()
  );
};

export {
  createRoles,
  updateRoles, 
  deleteRoles,
  fetchAllRole,
  searchRoles
};
