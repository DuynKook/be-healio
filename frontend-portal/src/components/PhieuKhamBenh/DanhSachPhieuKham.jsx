import React, { useEffect, useState } from "react";
import {
  Button,
  Space,
  Table,
  Tag,
  Spin,
  message,
  Tooltip,
  Modal,
  Form,
  Row,
  Col,
  Typography,
  Input,
  Radio,
} from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { useSelector } from "react-redux";
import {
  getMedicalExaminationsByPatientId,
} from "../../services/patient/patient.services";

const STATUS_MAP = {
  completed: "Đã khám",
};

const STATUS_COLOR_MAP = {
  completed: "green",
};

const ListMedicalExamination = () => {
  const user = useSelector((state) => state.account.user);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedRecord, setSelectedRecord] = useState(null);

  const fetchData = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const res = await getMedicalExaminationsByPatientId(user._id);
      // 🔥 Chỉ lấy phiếu khám đã khám
      const completed = (res.data || []).filter((item) => item.status === "completed");
      setData(completed);
    } catch (error) {
      message.error("Lỗi khi tải danh sách phiếu khám");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const columns = [
    { title: "STT", render: (_, __, index) => index + 1 },
    {
      title: "Ngày khám",
      dataIndex: "scheduledDate",
      render: (t) => (t ? new Date(t).toLocaleDateString("vi-VN") : "--"),
    },
    {
      title: "Giờ khám",
      dataIndex: "scheduledTimeSlot",
      render: (slot) => (typeof slot === "string" ? slot : slot?.time || "--"),
    },
    {
      title: "Họ tên",
      dataIndex: "patientProfileId",
      render: (p) => p?.fullName || "--",
    },
    {
      title: "Bác sĩ khám",
      dataIndex: "doctorId",
      render: (d) => d?.fullName || "--",
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (status) => (
        <Tag color={STATUS_COLOR_MAP[status]}>{STATUS_MAP[status]}</Tag>
      ),
    },
    {
      title: "Chi tiết",
      key: "action",
      align: "center",
      render: (_, record) => (
        <Tooltip title="Xem chi tiết">
          <Button
            icon={<EyeOutlined />}
            type="text"
            style={{ fontSize: 18 }}
            onClick={() => setSelectedRecord(record)}
          />
        </Tooltip>
      ),
    },
  ];

  const columnsMedicine = [
    { title: "STT", render: (_, __, index) => index + 1 },
    { title: "Tên thuốc", dataIndex: ["medication", "name"] },
    { title: "Liều lượng", dataIndex: "dosage" },
    { title: "Lần/ngày", dataIndex: "frequency" },
    { title: "Số ngày", dataIndex: "duration" },
    { title: "Ghi chú", dataIndex: "instructions" },
  ];

  return (
    <Spin spinning={loading}>
      <h3>Danh sách phiếu khám đã khám</h3>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="_id"
        pagination={{ pageSize: 5 }}
        bordered
      />

      {/* 🔽 Modal xem chi tiết */}
      <Modal
        open={!!selectedRecord}
        onCancel={() => setSelectedRecord(null)}
        footer={null}
        width={900}
        centered
        title="Xem chi tiết phiếu khám"
      >
        {selectedRecord && (
          <Form layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Typography.Title level={5}>Thông tin bệnh nhân</Typography.Title>
                <Form.Item label="Họ và tên">
                  <Input value={selectedRecord?.patientProfileId?.fullName || ""} readOnly />
                </Form.Item>
                <Form.Item label="Giới tính">
                  <Radio.Group value={selectedRecord?.patientProfileId?.gender} disabled>
                    <Radio value="Nam">Nam</Radio>
                    <Radio value="Nữ">Nữ</Radio>
                  </Radio.Group>
                </Form.Item>
                <Form.Item label="Số điện thoại">
                  <Input value={selectedRecord?.patientProfileId?.phoneNumber || ""} readOnly />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Typography.Title level={5}>Thông tin khám</Typography.Title>
                <Form.Item label="Bác sĩ">
                  <Input value={selectedRecord?.doctorId?.fullName || ""} readOnly />
                </Form.Item>
                <Form.Item label="Chuyên khoa">
                  <Input value={selectedRecord?.departmentId?.name || ""} readOnly />
                </Form.Item>
                <Form.Item label="Ngày khám">
                  <Input
                    value={
                      selectedRecord?.scheduledDate
                        ? new Date(selectedRecord.scheduledDate).toLocaleDateString("vi-VN")
                        : ""
                    }
                    readOnly
                  />
                </Form.Item>
                <Form.Item label="Giờ khám">
                  <Input
                    value={
                      typeof selectedRecord?.scheduledTimeSlot === "string"
                        ? selectedRecord?.scheduledTimeSlot
                        : selectedRecord?.scheduledTimeSlot?.time || ""
                    }
                    readOnly
                  />
                </Form.Item>
              </Col>
            </Row>

            <Typography.Title level={5}>Kết quả khám</Typography.Title>
            <Form.Item label="Chẩn đoán">
              <Input.TextArea value={selectedRecord?.diagnosis || ""} readOnly rows={2} />
            </Form.Item>
            <Form.Item label="Tiền sử bệnh">
              <Input.TextArea value={selectedRecord?.passMedicalHistory || ""} readOnly rows={2} />
            </Form.Item>
            <Form.Item label="Kết luận">
              <Input.TextArea value={selectedRecord?.conclusion || ""} readOnly rows={2} />
            </Form.Item>

<Typography.Title level={5}>Đơn thuốc</Typography.Title>
{selectedRecord?.prescriptionId?.items?.length > 0 ? (
  <Table
    columns={columnsMedicine}
    dataSource={selectedRecord.prescriptionId.items}
    pagination={false}
    size="small"
    bordered
    rowKey={(item, idx) => idx}
  />
) : (
  <p>Không có đơn thuốc</p>
)}

          </Form>
        )}
      </Modal>
    </Spin>
  );
};



export default ListMedicalExamination;
