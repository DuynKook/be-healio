import React, { useEffect, useState } from "react";
import { Table, Modal, Button, message, Space, Tag, Tooltip } from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { fetchAllPatientProfiles } from "../../../services/quanlynhansu/quanlynhansu.services";

const PatientManagement = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const loadPatients = async () => {
    setLoading(true);
    try {
      const res = await fetchAllPatientProfiles();
      if (res?.data) setPatients(res.data);
    } catch {
      message.error("Lỗi tải danh sách bệnh nhân");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

const handleViewDetail = async (record) => {
  try {
    setSelectedPatient(record); // dùng luôn record để hiển thị chi tiết
    setModalVisible(true);
  } catch (err) {
    console.error(err);
    message.error("Lỗi lấy thông tin bệnh nhân");
  }
};

  const columns = [
    { title: "STT", render: (_, __, index) => index + 1, width: 60 },
    { title: "Họ và tên", dataIndex: "fullName" },
    { title: "Email", dataIndex: "email" },
    { title: "Số điện thoại", dataIndex: "phoneNumber", render: (g) => g === "male" ? "Nam" : "Nữ" },
    { 
      title: "Địa chỉ", 
      render: (_, record) => 
        record.address 
          ? `${record.address.streetDetail}, ${record.address.ward}, ${record.address.district}, ${record.address.province}` 
          : ""
    },
    {
      title: "Hành động",
      align: "center",
      render: (_, record) => (
        <Space>
          <Tooltip title="Xem chi tiết">
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetail(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <div style={{ padding: "10px 0 20px", fontSize: "24px", textAlign: "center" }}>
        <span style={{ fontWeight: "550", color: "#2A95BF" }}>
          DANH SÁCH BỆNH NHÂN
        </span>
      </div>
      <Table
        dataSource={patients}
        columns={columns}
        loading={loading}
        rowKey="_id"
      />

      <Modal
        title="Chi tiết bệnh nhân"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={<Button onClick={() => setModalVisible(false)}>Đóng</Button>}
        width={600}
      >
        {selectedPatient ? (
          <div>
            <p><b>Họ và tên:</b> {selectedPatient.fullName}</p>
            <p><b>Ngày sinh:</b> {new Date(selectedPatient.dateOfBirth).toLocaleDateString()}</p>
            <p><b>Giới tính:</b> {selectedPatient.gender ? "Nam" : "Nữ"}</p>
            <p><b>Số điện thoại:</b> {selectedPatient.phoneNumber}</p>
            <p><b>Địa chỉ:</b> 
              {selectedPatient.address 
                ? `${selectedPatient.address.streetDetail}, ${selectedPatient.address.ward}, ${selectedPatient.address.district}, ${selectedPatient.address.province}` 
                : ""
              }
            </p>
            <p><b>CCCD:</b> {selectedPatient.identityNumber}</p>
            <p><b>Nghề nghiệp:</b> {selectedPatient.occupation}</p>
            <p><b>Email:</b> {selectedPatient.email || "Chưa có"}</p>
            <p><b>Dân tộc:</b> {selectedPatient.ethnicity || "Chưa có"}</p>
            <p><b>Bảo hiểm y tế:</b> {selectedPatient.insuranceNumber || "Chưa có"}</p>
          </div>
        ) : (
          <p>Đang tải...</p>
        )}
      </Modal>
    </div>
  );
};

export default PatientManagement;
