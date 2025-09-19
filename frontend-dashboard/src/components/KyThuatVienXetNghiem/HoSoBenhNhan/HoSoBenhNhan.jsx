import { Table, Button, Modal, Tag, Descriptions, Divider, Tooltip } from "antd";
import { useEffect, useState } from "react";
import { EyeOutlined } from "@ant-design/icons";
import { fetchAllPhieuXetNghiem } from "../../../services/laboratoryTestRecord.api";

const PatientTestRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allData, setAllData] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fetchRecords = async () => {
      setLoading(true);
      try {
        const res = await fetchAllPhieuXetNghiem();
        if (res?.data) {
          setAllData(res.data);

          const patientMap = new Map();

          res.data.forEach(item => {
            const patient = item.medicalExamination?.patientProfileId;
            if (!patient?._id) return;

            if (!patientMap.has(patient._id)) {
              patientMap.set(patient._id, {
                _id: patient._id,
                fullProfile: patient, // lưu toàn bộ object hồ sơ bệnh nhân
                hoTen: patient.fullName || "",
                ngaySinh: patient.dateOfBirth
                  ? new Date(patient.dateOfBirth).toLocaleDateString("vi-VN")
                  : "",
                gioiTinh: patient.gender ? "Nam" : "Nữ",
                soLanXetNghiem: 1
              });
            } else {
              patientMap.get(patient._id).soLanXetNghiem += 1;
            }
          });

          const mapped = Array.from(patientMap.values()).map((item, index) => ({
            ...item,
            stt: index + 1
          }));

          setRecords(mapped);
        }
      } catch (error) {
        console.error("Failed to fetch patient test records", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, []);

  const columns = [
    { title: "STT", dataIndex: "stt", key: "stt" ,align: "center" },
    { title: "Họ tên", dataIndex: "hoTen", key: "hoTen" },
    { title: "Ngày sinh", dataIndex: "ngaySinh", key: "ngaySinh", align: "center" },
    { title: "Giới tính", dataIndex: "gioiTinh", key: "gioiTinh", align: "center" },
    { title: "Số lần xét nghiệm", dataIndex: "soLanXetNghiem", key: "soLanXetNghiem", align: "center" },
    {
      title: "Chức năng",
      key: "action",
      align: "center",
      render: (_, record) => (
        <Tooltip title="Xem chi tiết">
          <EyeOutlined
            style={{ fontSize: 18, color: "#1890ff", cursor: "pointer" }}
            onClick={() => handleViewDetail(record)}
          />
        </Tooltip>
        
      ),
    },
  ];

  const handleViewDetail = (patient) => {
    setSelectedPatient(patient);
    setOpen(true);
  };

  const detailColumns = [
    { title: "STT", dataIndex: "stt", key: "stt",  align: "center"},
    {
      title: "Tên xét nghiệm",
      dataIndex: "testName",
      key: "testName",
      render: (text) => text || "—"
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (status) => (
        <Tag color={status === "Hoàn thành" ? "green" : "blue"}>{status}</Tag>
      ),
    },
    {
      title: "Ngày thực hiện",
      dataIndex: "resultDate",
      align: "center",
      key: "resultDate"
    },
  ];

  const detailData = allData
    .filter(item => item.medicalExamination?.patientProfileId?._id === selectedPatient?._id)
    .map((item, idx) => ({
      stt: idx + 1,
      testName: item.testItems?.map(t => t.laboratoryTestCategoryId?.name).join(", "),
      status: item.status === "completed" ? "Hoàn thành" : "Đang xử lý",
      resultDate: item.resultDate
        ? new Date(item.resultDate).toLocaleDateString("vi-VN")
        : "",
    }));

  return (
    <div style={{ padding: 20 }}>
      <div
        style={{
          padding: "10px 0 20px",
          fontSize: "24px",
          textAlign: "center",
        }}
      >
        <span style={{ fontWeight: "550", color: "#2A95BF" }}>
          DANH SÁCH BỆNH NHÂN CÓ PHIẾU XÉT NGHIỆM
        </span>
      </div>

      <Table
        dataSource={records}
        columns={columns}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 5 }}
      />

      <Modal
        title={`Thông tin bệnh nhân - ${selectedPatient?.hoTen || ""}`}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={900}
      >
        {selectedPatient && (
          <>
            <Descriptions bordered column={2} size="small" style={{ marginBottom: 20 }}>
              <Descriptions.Item label="Họ tên">{selectedPatient.fullProfile?.fullName}</Descriptions.Item>
              <Descriptions.Item label="Ngày sinh">
                {selectedPatient.fullProfile?.dateOfBirth
                  ? new Date(selectedPatient.fullProfile.dateOfBirth).toLocaleDateString("vi-VN")
                  : ""}
              </Descriptions.Item>
              <Descriptions.Item label="Giới tính">
                {selectedPatient.fullProfile?.gender ? "Nam" : "Nữ"}
              </Descriptions.Item>
              <Descriptions.Item label="Số điện thoại">{selectedPatient.fullProfile?.phoneNumber}</Descriptions.Item>
              <Descriptions.Item label="CCCD">{selectedPatient.fullProfile?.identityNumber}</Descriptions.Item>
              <Descriptions.Item label="Nghề nghiệp">{selectedPatient.fullProfile?.occupation}</Descriptions.Item>
              <Descriptions.Item label="Email">{selectedPatient.fullProfile?.email || "—"}</Descriptions.Item>
              <Descriptions.Item label="Bảo hiểm">{selectedPatient.fullProfile?.insuranceNumber || "—"}</Descriptions.Item>
              <Descriptions.Item label="Địa chỉ" span={2}>
                {`${selectedPatient.fullProfile?.address?.streetDetail}, ${selectedPatient.fullProfile?.address?.ward}, ${selectedPatient.fullProfile?.address?.district}, ${selectedPatient.fullProfile?.address?.province}`}
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">Danh sách phiếu xét nghiệm</Divider>

            <Table
              dataSource={detailData}
              columns={detailColumns}
              rowKey="stt"
              pagination={false}
            />
          </>
        )}
      </Modal>
    </div>
  );
};

export default PatientTestRecords;
