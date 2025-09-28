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

// Lấy tất cả phiếu chẩn đoán hình ảnh
const fetchAllPhieuChanDoan = async () => {
  return axios.get(
    `/api/imaging-form/get-all-imagingDiagnosticForm`,
    getAuthHeader()
  );
};

//Cập nhật trạng thái phiếu chẩn đoán
const updatePhieuChanDoanStatus = async (id, status) => {
  return axios.put(
    `/api/imaging-form/update-imagingDiagnosticForm-status/${id}/status`,
    { status },
    getAuthHeader()
  );
};

// // Cập nhật kết quả chẩn đoán (kèm phòng + thiết bị)
const capNhatKetQuaChanDoan = async (id, formItemsResults, facilityId, equipmentId) => {
  return axios.put(
    `/api/imaging-form/update-imagingDiagnosticForm/${id}`,
    {
      formItemsResults,
      facilityId,
      equipmentId,
    },
    getAuthHeader()
  );
};

const capNhatTrangThaiThanhToanChanDoan = async (id, status) => {
  return axios.put(
    `/api/imaging-form/update-imagingDiagnosticForm-payment-status/${id}/status`,
    { status },
    getAuthHeader()
  );
}

const guiChiDinhCanLamSang = (payload) => {
  return axios.post(
    `/api/imaging-form/create-imagingDiagnosticForm`,
    payload,
    getAuthHeader()
  );
};

export {
  fetchAllPhieuChanDoan,
  updatePhieuChanDoanStatus,
  capNhatKetQuaChanDoan,
  guiChiDinhCanLamSang,
  capNhatTrangThaiThanhToanChanDoan
};
