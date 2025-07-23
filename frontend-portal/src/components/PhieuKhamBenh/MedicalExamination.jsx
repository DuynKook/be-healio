import React, { useEffect, useState } from "react";
import {
  Button,
  Space,
  Popconfirm,
  Row,
  Col,
  Typography,
  Radio,
  DatePicker,
  TimePicker,
  Upload,
  Table,
  Tag,
  Spin,
  message,
  Modal,
  Descriptions,
  Form,
  Input,
  Select,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { useSelector } from "react-redux";
import {
  getMedicalExaminationsByPatientId,
  // updateMedicalExamination,
  // cancelMedicalExamination,
} from "../../services/patient/patient.services"; // Cập nhật cho đúng service
import dayjs from "dayjs";
const { Option } = Select;

const STATUS_COLOR_MAP = {
  pending: "gold",
  in_progress: "blue",
  completed: "green",
  cancelled: "red",
};

const PAYMENT_COLOR_MAP = {
  unpaid: "red",
  paid: "green",
  pending: "orange",
  refunded: "blue",
};

const STATUS_MAP = {
  pending: "Chờ khám",
  in_progress: "Đang khám",
  completed: "Đã khám",
  cancelled: "Đã hủy",
};

const PAYMENT_MAP = {
  unpaid: "Chưa thanh toán",
  paid: "Đã thanh toán",
  pending: "Đang xử lý",
  refunded: "Hoàn tiền",
};

const MedicalExaminationsList = () => {
  const user = useSelector((state) => state.account.user);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [viewingRecord, setViewingRecord] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const res = await getMedicalExaminationsByPatientId(user._id);
      setData(res.data);
    } catch (error) {
      console.error(error);
      message.error("Lỗi khi tải danh sách phiếu khám");
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (dob) => {
  if (!dob) return "";
  return dayjs().diff(dayjs(dob), "year");
};

const handleEdit = (record) => {
  setEditingRecord(record);
  console.log("DOB:", record.patientProfileId?.dateOfBirth);

const dob = record.patientProfileId?.dateOfBirth;
  form.setFieldsValue({
    // Thông tin bệnh nhân
    fullName: record.patientProfileId?.fullName || "",
    gender: record.patientProfileId?.gender || "",
    phoneNumber: record.patientProfileId?.phoneNumber || "",
     age: calculateAge(dob),
    address: record.patientProfileId?.address
  ? `${record.patientProfileId.address.streetDetail}, ${record.patientProfileId.address.ward}, ${record.patientProfileId.address.district}, ${record.patientProfileId.address.province}`
  : "",


    // Thông tin đặt khám
    doctorName: record.doctorId?.fullName || "",
    scheduledDate: record.scheduledDate ? dayjs(record.scheduledDate) : null,
    scheduledTimeSlot: record.scheduledTimeSlot?.time
      ? dayjs(record.scheduledTimeSlot.time, "HH:mm")
      : dayjs(record.scheduledTimeSlot, "HH:mm"),
    reasonForVisit: record.reasonForVisit || "",
    specialty: record.specialty || "",
  });
};

  const handleCancel = async (id) => {
    try {
      await cancelMedicalExamination(id);
      message.success("Đã hủy phiếu khám");
      fetchData();
    } catch (err) {
      console.error(err);
      message.error("Hủy thất bại");
    }
  };

  const handleUpdate = async () => {
  try {
    const values = await form.validateFields();

    // Format lại dữ liệu trước khi gửi
    const updatedData = {
      ...editingRecord,
      scheduledDate: values.scheduledDate.toISOString(),
      scheduledTimeSlot: {
        time: values.scheduledTimeSlot.format("HH:mm"),
      },
      reasonForVisit: values.reasonForVisit,
      specialty: values.specialty,
    };

    // Gửi API cập nhật
    await updateMedicalExamination(editingRecord._id, updatedData);

    message.success("Cập nhật thành công!");
    setEditingRecord(null);
    fetchData();
  } catch (error) {
    console.error(error);
    message.error("Cập nhật thất bại!");
  }
};


  useEffect(() => {
    fetchData();
  }, [user]);

  const columns = [
    {
      title: "STT",
      render: (_, __, index) => index + 1,
      // width: 60,
    },
    {
      title: "Ngày khám",
      dataIndex: "scheduledDate",
      render: (text) => (text ? new Date(text).toLocaleDateString("vi-VN") : "--"),
    },
    {
      title: "Giờ khám",
      dataIndex: "scheduledTimeSlot",
      render: (slot) => typeof slot === "string" ? slot : slot?.time || "--",
    },
    {
      title: "Họ tên",
      dataIndex: "patientProfileId",
      render: (profile) => profile?.fullName || "--",
    },
    // {
    //   title: "Số điện thoại",
    //   dataIndex: "patientProfileId",
    //   render: (profile) => profile?.phoneNumber || "--",
    // },
    {
      title: "Bác sĩ khám",
      dataIndex: "doctorId",
      render: (doctor) => doctor?.fullName || "--",
    },
    {
      title: "Lý do khám",
      dataIndex: "reasonForVisit",
      render: (text) => text || "--",
    },
    {
      title: "Trạng thái khám",
      dataIndex: "status",
      render: (status) => (
        <Tag color={STATUS_COLOR_MAP[status] || "default"}>
          {STATUS_MAP[status] || status}
        </Tag>
      ),
    },
    {
      title: "Thanh toán",
      dataIndex: "paymentStatus",
      render: (status) => (
        <Tag color={PAYMENT_COLOR_MAP[status] || "default"}>
          {PAYMENT_MAP[status] || status}
        </Tag>
      ),
    },
    {
      title: "Giá (VNĐ)",
      dataIndex: "price",
      render: (value) =>
        typeof value === "number" ? value.toLocaleString("vi-VN") : "--",
    },
    {
  title: "Chức năng",
  key: "action",
  render: (_, record) => (
    <Space>
      <Button
        icon={<EditOutlined />}
        type="text"
        onClick={() => handleEdit(record)}
      />
      <Popconfirm
        title="Bạn có chắc muốn hủy phiếu khám này?"
        onConfirm={() => handleCancel(record._id)}
        okText="Đồng ý"
        cancelText="Hủy"
      >
        <Button icon={<DeleteOutlined />} type="text" danger />
      </Popconfirm>
    </Space>
  ),
},

  ];

  return (
    <Spin spinning={loading}>
      <h2 style={{ marginBottom: 16 }}>Danh sách phiếu khám</h2>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="_id"
        pagination={{ pageSize: 5 }}
        bordered
      />
        {/* Modal sửa phiếu khám */}
<Modal
  open={!!editingRecord}
  onCancel={() => setEditingRecord(null)}
  onOk={handleUpdate}
  title="Chỉnh sửa đặt hẹn"
  okText="Cập nhật"
  cancelText="Hủy bỏ"
  width={1000}
>
  <Form layout="vertical" form={form}>
    <Row gutter={16}>
      <Col span={12}>
  <Typography.Title level={5}>Thông tin bệnh nhân</Typography.Title>
  <Row gutter={8}>
    <Col span={12}>
      <Form.Item label="Họ và tên" name="fullName" rules={[{ required: true }]}>
        <Input readOnly  />
      </Form.Item>
    </Col>
    <Col span={12}>
      <Form.Item label="Giới tính" name="gender">
        <Radio.Group disabled >
          <Radio value="Nam">Nam</Radio>
          <Radio value="Nữ">Nữ</Radio>
          <Radio value="Khác">Khác</Radio>
        </Radio.Group>
      </Form.Item>
    </Col>
    <Col span={12}>
      <Form.Item label="Số điện thoại" name="phoneNumber" rules={[{ required: true }]}>
        <Input readOnly  />
      </Form.Item>
    </Col>
    <Col span={12}>
      <Form.Item label="Tuổi" name="age">
        <Input readOnly />
      </Form.Item>

    </Col>
    <Col span={24}>
      <Form.Item label="Địa chỉ" name="address">
        <Input readOnly  />
      </Form.Item>
    </Col>
  </Row>
</Col>

      <Col span={12}>
        <Typography.Title level={5}>Thông tin đặt khám</Typography.Title>
        <Row gutter={8}>
          <Col span={12}>
            <Form.Item label="Bác sĩ" name="doctorName" rules={[{ required: true }]}>
              <Input  />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Chuyên khoa" name="specialty" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={8}>
          <Col span={12}>
            <Form.Item label="Ngày đặt hẹn" name="scheduledDate" rules={[{ required: true }]}>
              <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Giờ đặt hẹn" name="scheduledTimeSlot" rules={[{ required: true }]}>
              <TimePicker format="HH:mm" style={{ width: "100%" }} />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="Lý do khám" name="reasonForVisit">
          <Input.TextArea placeholder="Mô tả tình trạng mắc bệnh, triệu chứng..." rows={4} />
        </Form.Item>
      </Col>
    </Row>
  </Form>
</Modal>


      
    </Spin>
  );
};

export default MedicalExaminationsList;
