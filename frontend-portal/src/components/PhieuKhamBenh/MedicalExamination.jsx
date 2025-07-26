import React, { useEffect, useState } from "react";
import { Button, Space, Popconfirm, Table, Tag, Spin, message, Form } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { useSelector } from "react-redux";
import {
  fetchAllDepartments,
  fetchAllDoctor,
  getMedicalExaminationsByPatientId,
  // updateMedicalExamination,
  // cancelMedicalExamination,
} from "../../services/patient/patient.services";
import dayjs from "dayjs";
import EditMedicalExaminationModal from "./EditMedicalExamination";

const STATUS_COLOR_MAP = { pending: "gold", in_progress: "blue", completed: "green", cancelled: "red" };
const PAYMENT_COLOR_MAP = { unpaid: "red", paid: "green", pending: "orange", refunded: "blue" };

const MedicalExaminationsList = () => {
  const user = useSelector((state) => state.account.user);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);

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

  const columns = [
    { title: "STT", render: (_, __, index) => index + 1 },
    { title: "Ngày khám", dataIndex: "scheduledDate", render: (t) => (t ? new Date(t).toLocaleDateString("vi-VN") : "--") },
    { title: "Giờ khám", dataIndex: "scheduledTimeSlot", render: (slot) => (typeof slot === "string" ? slot : slot?.time || "--") },
    { title: "Họ tên", dataIndex: "patientProfileId", render: (p) => p?.fullName || "--" },
    { title: "Bác sĩ khám", dataIndex: "doctorId", render: (d) => d?.fullName || "--" },
    { title: "Lý do khám", dataIndex: "reasonForVisit", render: (text) => text || "--" },
    {
      title: "Trạng thái khám",
      dataIndex: "status",
      render: (status) => <Tag color={STATUS_COLOR_MAP[status] || "default"}>{status}</Tag>,
    },
    {
      title: "Thanh toán",
      dataIndex: "paymentStatus",
      render: (status) => <Tag color={PAYMENT_COLOR_MAP[status] || "default"}>{status}</Tag>,
    },
    {
      title: "Chức năng",
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} type="text" onClick={() => handleEdit(record)} />
          <Popconfirm title="Hủy phiếu khám này?" onConfirm={() => handleCancel(record._id)}>
            <Button icon={<DeleteOutlined />} type="text" danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Spin spinning={loading}>
      <h2>Danh sách phiếu khám</h2>
      <Table columns={columns} dataSource={data} rowKey="_id" pagination={{ pageSize: 5 }} bordered />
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

export default MedicalExaminationsList;
