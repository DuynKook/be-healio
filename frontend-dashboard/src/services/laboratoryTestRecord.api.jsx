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

// Lấy tất cả phiếu xét nghiệm
const fetchAllPhieuXetNghiem = async () => {
  return axios.get(
    `/api/laboratoryTestRecord/get-all-laboratoryTestRecord`,
    getAuthHeader()
  );
};

// Cập nhật trạng thái phiếu xét nghiệm
const updatePhieuXetNghiemStatus = async (id, status) => {
  return axios.put(
    `/api/laboratoryTestRecord/update-laboratoryTestRecord-status/${id}/status`,
    { status },
    getAuthHeader()
  );
};

// Cập nhật kết quả xét nghiệm (kèm phòng + thiết bị)
const capNhatKetQuaXetNghiem = async (
  id,
  testItemsResults,
  facilityId,
  equipmentId
) => {
  return axios.put(
    `/api/laboratoryTestRecord/update-laboratoryTestRecord/${id}`,
    {
      testItemsResults,
      facilityId,
      equipmentId,
    },
    getAuthHeader()
  );
};

const capNhatTrangThaiThanhToanXetNghiem = async (id, status) => {
  return axios.put(
    `/api/laboratoryTestRecord/update-laboratoryTestRecord-payment-status/${id}/status`,
    { status },
    getAuthHeader()
  );
};

export {
  fetchAllPhieuXetNghiem,
  updatePhieuXetNghiemStatus,
  capNhatKetQuaXetNghiem,
  capNhatTrangThaiThanhToanXetNghiem,
};
