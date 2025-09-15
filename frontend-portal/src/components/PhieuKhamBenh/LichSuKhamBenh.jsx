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
  Typography,
} from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { BsCameraVideoFill } from "react-icons/bs";
import { IoChatbubbleEllipsesSharp } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
// import {
//   fetchAllDepartments,
//   fetchAllDoctor,
//   getMedicalExaminationsByPatientId,
//   createVnpayPaymentUrl,
//   updateMedicalExamination,
//   cancelMedicalExamination,
// } from "../../services/patient/patient.services";
import { fetchAllDepartments } from "../../services/medicalSpecialty.api";
import { fetchAllDoctor } from "../../services/user.api";
import { 
  getMedicalExaminationsByPatientId,
  updateMedicalExamination,
  cancelMedicalExamination
} from "../../services/medicalRecord.api";
import dayjs from "dayjs";
import EditMedicalExaminationModal from "./CapNhatPhieuKham";

const STATUS_MAP = {
  pending: "Chờ khám",
  in_progress: "Đang khám",
  completed: "Đã khám",
  cancelled: "Đã hủy",
};

const PAYMENT_STATUS_MAP = {
  pending: "Chờ thanh toán",
  partial: "Đã thanh toán cọc",
  paid: "Đã thanh toán đủ",
  refunded: "Hoàn tiền"
};

const STATUS_COLOR_MAP = {
  pending: "gold",
  in_progress: "blue",
  completed: "green",
  cancelled: "red",
};

const PAYMENT_COLOR_MAP = {
  pending: "orange",
  partial: "gold",
  paid: "green",
  refunded: "blue"
};

const FILTER_OPTIONS = [
  { label: "Đã thanh toán đủ", value: "paid" },
  { label: "Đã thanh toán cọc", value: "partial" },
  { label: "Chưa thanh toán", value: "pending" },
  { label: "Đã khám", value: "completed" },
  { label: "Đã hủy", value: "cancelled" },
];
const MedicalHistory = () => {
  const user = useSelector((state) => state.account.user);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [filterType, setFilterType] = useState("paid");
  const navigate = useNavigate();
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const res = await getMedicalExaminationsByPatientId(user._id);
      setData(res.data);
      console.log("Danh sách phiếu khám:", res.data);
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
      const payload = {
        doctorId: values.doctorId,
        departmentId: values.departmentId,
        scheduledDate: values.scheduledDate
          ? values.scheduledDate.format("YYYY-MM-DD")
          : null,
        scheduledTimeSlot: values.scheduledTimeSlot,
        reasonForVisit: values.reasonForVisit,
        consultationType: values.consultationType,
      };
      console.log(payload);

      await updateMedicalExamination(editingRecord._id, payload);

      message.success("Cập nhật thành công!");
      handleCloseModal();
      fetchData();
    } catch (error) {
      console.error(error);
      message.error("Cập nhật thất bại!");
    }
  };

  const handleCancel = async (id) => {
    try {
      console.log("Gửi yêu cầu hủy phiếu khám với id:", id);
      const res = await cancelMedicalExamination(id); // API call
      console.log("Kết quả hủy:", res);

      message.success("Hủy phiếu khám thành công");
      fetchData(); // tải lại danh sách
    } catch (error) {
      console.error("Lỗi khi hủy phiếu khám:", error);

      if (error.response?.data?.message) {
        message.error(error.response.data.message);
      } else {
        message.error("Hủy phiếu khám thất bại");
      }
    }
  };

  const handlePay = async (record) => {
    try {
      const remain = (record.discountedPrice || 0) - (record.amountpaid || 0);
      if (remain <= 0) {
        message.info("Phiếu này đã thanh toán đủ.");
        return;
      }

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

  const filteredData = data.filter((record) => {
    if (filterType === "completed") {
      return (
        record.status === "completed" &&
        record.paymentStatus === "paid" &&
        record.status !== "cancelled"
      );
    }

    if (filterType === "paid") {
      return (
        record.status === "pending" &&
        record.paymentStatus === "paid" &&
        record.status !== "cancelled"
      );
    }

    if (filterType === "partial") {
      return (
        record.status === "pending" &&
        record.paymentStatus === "partial" &&
        record.status !== "cancelled"
      );
    }

    if (filterType === "pending") {
      return (
        record.paymentStatus === "pending" &&
        record.status !== "cancelled"
      );
    }

    if (filterType === "cancelled") {
      return record.status === "cancelled";
    }

    return true;
  });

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
      render: (slot) =>
        slot?.timeRange ||
        slot?.time ||
        (typeof slot === "string" ? slot : "--"),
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
        const formatCurrency = (value) => `${(value || 0).toLocaleString()}đ`;

        const paid = record.amountpaid || 0;
        const total = record.discountedPrice || 0;
        const remain = Math.max(total - paid, 0);

        if ((paid > 0 && paid < total) || paid === 0) {
          return (
            <Space direction="vertical">
              <Tag color="orange">
                Đã thanh toán: {formatCurrency(paid)} / {formatCurrency(total)}
              </Tag>
              {record.status !== "cancelled" && (
                <Button
                  type="primary"
                  size="small"
                  onClick={() => handlePay(record)}
                >
                  Thanh toán tiếp {formatCurrency(remain)}
                </Button>
              )}
            </Space>
          );
        }

        if (paid >= total && total > 0) {
          return (
            <Tag color="green">Đã thanh toán đủ {formatCurrency(total)}</Tag>
          );
        }

        if (paid === 0 && total > 0) {
          return (
            <Button
              type="primary"
              size="small"
              onClick={() => handlePay(record)}
            >
              Thanh toán {formatCurrency(total)}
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
              title={
                <span style={{ fontSize: "16px" }}>Hủy phiếu khám này?</span>
              }
              onConfirm={() => handleCancel(record._id)}
              okText="OK"
              cancelText="Hủy"
              okButtonProps={{
                style: { minWidth: 50, height: 20 },
                type: "primary",
              }}
              cancelButtonProps={{
                style: { minWidth: 50, height: 20 },
              }}
            >
              <Button icon={<DeleteOutlined />} type="text" danger />
            </Popconfirm>
          </Tooltip>
          <Tooltip title="Gọi video tư vấn">
            <BsCameraVideoFill
              style={commonProps("#1890ff")}
              onClick={() => {
                window.open(
                  `http://localhost:3000/user/dashboard/video-call?appointmentId=${record._id}&doctorId=${record.doctorId._id}&patientId=${record.patientId}&currentUserID=${user?._id}&currentRole=${user?.role}`,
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
                  `/user/dashboard/messages?appointmentId=${record._id}&doctorId=${record.doctorId._id}&patientId=${record.patientId}&currentUserID=${user?._id}&currentRole=${user?.role}`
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
      <Space style={{ marginBottom: 16 }}>
        {FILTER_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            type={filterType === opt.value ? "primary" : "default"}
            onClick={() => setFilterType(opt.value)}
            style={{
              borderRadius: 20,
              fontWeight: 600,
              background:
                filterType === opt.value
                  ? "linear-gradient(to right, #00c6ff, #0072ff)"
                  : "#f5f5f5",
              color: filterType === opt.value ? "white" : "#003a8c",
              border: "none",
            }}
          >
            {opt.label}
          </Button>
        ))}
      </Space>
      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey="_id"
        pagination={{ pageSize: 5 }}
        bordered
        locale={{
          emptyText: (
            <Typography.Text
              strong
              style={{
                fontSize: 18,
                display: "block",
                textAlign: "center",
                padding: "20px 0",
              }}
            >
              Bạn chưa có phiếu khám nào
            </Typography.Text>
          ),
        }}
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
