import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};
const themCoSoVatChat = (payload) => {
  return axios.post(
    `/api/facility/create-facility`,
    payload,
    getAuthHeader()
  );
};

const fetchDanhSachCoSoVatChat = () => {
  return axios.get(`/api/facility/get-all-facilities`, getAuthHeader());
};

// Lấy tất cả Cơ sở vật chất
const fetchCoSoVatChat = async () => {
  return axios.get(
    `/api/facility/get-all-facilities`,
    getAuthHeader()
  );
};

const updateThongTinCoSoVatChat = (id, payload) => {
  return axios.put(
    `/api/facility/update-facility/${id}`,
    payload,
    getAuthHeader()
  );
};


const cancelCoSoVatChat = (id) => {
  return axios.delete(
    `/api/truongkhoa/delete-facility/${id}`,
    getAuthHeader()
  );
};


export {
  themCoSoVatChat,
  fetchDanhSachCoSoVatChat,
  updateThongTinCoSoVatChat,
  cancelCoSoVatChat,
  fetchCoSoVatChat,
};
