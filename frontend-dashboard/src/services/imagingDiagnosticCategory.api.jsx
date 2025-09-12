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

// Lấy tất cả danh mục chẩn đoán hình ảnh
const fetchAllImagingDiagnosticCategories = () => {
  return axios.get(`/api/imagingDiagnosticCategory/get-all-category`);
};

// Tìm kiếm danh mục theo keyword
const searchImagingDiagnosticCategories = (keyword) => {
  return axios.get(`/api/imagingDiagnosticCategory/search`, {
    params: { keyword },
  });
};

// Tạo mới danh mục (chỉ KTV CĐHA)
const createImagingDiagnosticCategory = (payload) => {
  return axios.post(
    `/api/imagingDiagnosticCategory/create`,
    payload,
    getAuthHeader()
  );
};

// Cập nhật danh mục (chỉ KTV CĐHA)
const updateImagingDiagnosticCategory = (id, payload) => {
  return axios.put(
    `/api/imagingDiagnosticCategory/update/${id}`,
    payload,
    getAuthHeader()
  );
};

// Xóa danh mục (chỉ KTV CĐHA)
const deleteImagingDiagnosticCategory = (id) => {
  return axios.delete(
    `/api/imagingDiagnosticCategory/delete/${id}`,
    getAuthHeader()
  );
};

export {
  fetchAllImagingDiagnosticCategories,
  searchImagingDiagnosticCategories,
  createImagingDiagnosticCategory,
  updateImagingDiagnosticCategory,
  deleteImagingDiagnosticCategory,
};
