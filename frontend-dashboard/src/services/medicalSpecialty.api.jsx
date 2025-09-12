import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const fetchAllDepartments = () => {
  return axios.get(`/api/medical-specialty/get-all-departments`, getAuthHeader());
};


const createDepartment = (data) => {
  return axios.post("/api/medical-specialty/create-department", data, getAuthHeader());
};

const updateDepartment = (_id, data) => {
  return axios.put(`/api/medical-specialty/update-department/${_id}`, data, getAuthHeader());
};

const deleteDepartment = (id) => {
  return axios.delete(`/api/medical-specialty/delete-department/${id}`, getAuthHeader());
};

export { fetchAllDepartments, createDepartment, updateDepartment, deleteDepartment };
