import React, { useEffect, useState } from "react";
import {
  Button,
  Space,
  Popconfirm,
  Table,
  Tag,
  Spin,
  message,
  Form,
  Tooltip,
} from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { BsCameraVideoFill } from "react-icons/bs";
import { IoChatbubbleEllipsesSharp } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  fetchAllDepartments,
  fetchAllDoctor,
  getMedicalExaminationsByPatientId,
  createVnpayPaymentUrl,
  // updateMedicalExamination,
  // cancelMedicalExamination,
} from "../../services/patient/patient.services";
import dayjs from "dayjs";
import EditMedicalExaminationModal from "./EditMedicalExamination";

const STATUS_MAP = {
  pending: "Chờ khám",
  in_progress: "Đang khám",
  completed: "Đã khám",
  cancelled: "Đã hủy",
};

const PAYMENT_STATUS_MAP = {
  unpaid: "Chưa thanh toán",
  paid: "Đã thanh toán",
  pending: "Chờ thanh toán",
  refunded: "Hoàn tiền",
};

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

const MedicalHistory = () => {
  const user = useSelector((state) => state.account.user);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const navigate = useNavigate();

  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const res = await getMedicalExaminationsByPatientId(user._id);
      setData(res.data);
    } catch (error) {
      message.error("Lỗi khi tải danh sách phiếu khám");
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await fetchAllDepartments();
      setDepartments(res.data || []);
    } catch (error) {
      message.error("Lỗi khi tải danh sách chuyên khoa");
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await fetchAllDoctor();
      setDoctors(res.data || []);
    } catch (error) {
      message.error("Lỗi khi tải danh sách bác sĩ");
    }
  };

  useEffect(() => {
    fetchData();
    fetchDepartments();
    fetchDoctors();
  }, [user]);

  const handleEdit = (record) => {
    setEditingRecord(record);
  };

  const handleCloseModal = () => {
    setEditingRecord(null);
    form.resetFields();
  };

  const handleUpdate = async (values) => {
    if (!editingRecord) return;

    try {
      const updatedData = {
        ...editingRecord,
        scheduledDate: values.scheduledDate.toISOString(),
        scheduledTimeSlot: { time: values.scheduledTimeSlot.format("HH:mm") },
        reasonForVisit: values.reasonForVisit,
        doctorId: values.doctorId,
        departmentId: values.departmentId,
      };

      await updateMedicalExamination(editingRecord._id, updatedData);

      message.success("Cập nhật thành công!");
      handleCloseModal();
      fetchData();
    } catch (error) {
      message.error("Cập nhật thất bại!");
    }
  };

  const handleCancel = async (id) => {
    try {
      await cancelMedicalExamination(id);
      message.success("Đã hủy phiếu khám");
      fetchData();
    } catch (err) {
      message.error("Hủy thất bại");
    }
  };

  const handlePay = async (record) => {
    try {
      const remain = (record.price || 0) - (record.amountPaid || 0);

      if (remain <= 0) {
        message.info("Phiếu này đã thanh toán đủ.");
        return;
      }

      // 🔵 Gọi API VNPay (có thể mở modal chọn phương thức nếu muốn)
      const res = await createVnpayPaymentUrl(
        record._id,
        remain,
        record.patientProfileId?.fullName || "Khách hàng"
      );

      if (res?.data?.paymentUrl || res?.data?.payment_url) {
        window.location.href = res.data.paymentUrl || res.data.payment_url;
      } else {
        message.error("Không tạo được link thanh toán.");
      }
    } catch (err) {
      console.error("Lỗi thanh toán:", err);
      message.error("Thanh toán thất bại.");
    }
  };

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
      render: (_, record) => {
        const paid = record.amountPaid || 0;
        const total = record.price || 0;
        const remain = total - paid;

        if (paid > 0 && paid < total) {
          return (
            <Space direction="vertical">
              <Tag color="orange">
                Đã thanh toán: {paid.toLocaleString()}đ /{" "}
                {total.toLocaleString()}đ
              </Tag>
              <Button
                type="primary"
                size="small"
                onClick={() => handlePay(record)}
              >
                Thanh toán tiếp {remain.toLocaleString()}đ
              </Button>
            </Space>
          );
        }

        if (paid >= total && total > 0) {
          return (
            <Tag color="green">Đã thanh toán đủ {total.toLocaleString()}đ</Tag>
          );
        }

        if (paid === 0 && total > 0) {
          return (
            <Button
              type="primary"
              size="small"
              onClick={() => handlePay(record)}
            >
              Thanh toán {total.toLocaleString()}đ
            </Button>
          );
        }

        return (
          <Tag color={PAYMENT_COLOR_MAP[record.paymentStatus] || "default"}>
            {record.paymentStatus}
          </Tag>
        );
      },
    },

    {
      title: "Chức năng",
      render: (_, record) => (
        <Space>
          <Tooltip title="Sửa phiếu khám">
            <Button
              icon={<EditOutlined />}
              type="text"
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Hủy phiếu khám">
            <Popconfirm
              title="Hủy phiếu khám này?"
              onConfirm={() => handleCancel(record._id)}
            >
              <Button icon={<DeleteOutlined />} type="text" danger />
            </Popconfirm>
          </Tooltip>
          <Tooltip title="Gọi video tư vấn">
            <BsCameraVideoFill
              style={commonProps("#1890ff")}
              onClick={() => {
                window.open(
                  `http://localhost:3000/user/dashboard/video-call?appointmentId=${record._id}&doctorId=${record.doctorId._id}&patientId=${record.patientId}&currentUserID=${user?._id}&currentRole=${user?.roleId?.roleName}`,
                  "_blank"
                );
              }}
            />
          </Tooltip>
          <Tooltip title="Trò chuyện với bác sĩ">
            <IoChatbubbleEllipsesSharp
              style={commonProps("#52c41a")}
              onClick={() => {
                navigate(
                  `/user/dashboard/messages?appointmentId=${record._id}&doctorId=${record.doctorId._id}&patientId=${record.patientId}&currentUserID=${user?._id}&currentRole=${user?.roleId?.roleName}`
                );
              }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const commonProps = (color) => ({
    color,
    cursor: "pointer",
    fontSize: 18,
  });
  return (
    <Spin spinning={loading}>
      <h3>Lịch sử khám bệnh</h3>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="_id"
        pagination={{ pageSize: 5 }}
        bordered
      />
      <EditMedicalExaminationModal
        open={!!editingRecord}
        onCancel={handleCloseModal}
        onOk={handleUpdate}
        form={form}
        record={editingRecord}
        doctors={doctors}
        departments={departments}
      />
    </Spin>
  );
};

export default MedicalHistory;
