import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import {
  Modal,
  Form,
  Row,
  Col,
  Typography,
  Radio,
  DatePicker,
  Input,
  Select,
  Button,
  Space,
  Table,
  message,
  Spin,
} from "antd";
import { getWorkScheduleByDoctor } from "../../services/patient/patient.services";

const EditMedicalExaminationModal = ({ open, onCancel, onOk, form, doctors = [], departments = [], record }) => {
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [workSchedules, setWorkSchedules] = useState([]);
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const hasCompleted = record?.status === "completed";

  const consultationTypes = [
    { value: "OFFLINE", label: "Khám chuyên khoa" },
    { value: "ONLINE", label: "Khám trực tuyến" },
  ];
const normalizeTime = (str) => str?.replace(/\s/g, "").trim(); // loại bỏ tất cả dấu cách

const fetchWorkSchedule = async (doctorId) => {
  setLoadingSlots(true);
  try {
    const res = await getWorkScheduleByDoctor(doctorId);
    setWorkSchedules(res?.data || []);
    return res?.data || [];
  } catch (err) {
    message.error("Không lấy được lịch bác sĩ");
    setWorkSchedules([]);
    return [];
  } finally {
    setLoadingSlots(false);
  }
};


  const updateAvailableTimeSlots = (scheduleData, selectedDate, consultationType) => {
    const selectedDateStr = dayjs(selectedDate).format("YYYY-MM-DD");
    const filtered = scheduleData.filter(
      (item) =>
        dayjs(item.date).format("YYYY-MM-DD") === selectedDateStr &&
        item.consultationType === consultationType
    );

    const slots = filtered.flatMap((item) => item.timeSlots);
    setAvailableTimeSlots(slots);
  };

    useEffect(() => {
    const fetchData = async () => {
      if (record?.doctorId?._id && record?.scheduledDate) {
        const fetchedSchedules = await fetchWorkSchedule(record.doctorId._id);
        updateAvailableTimeSlots(
          fetchedSchedules,
          dayjs(record.scheduledDate),
          record.consultationType
        );
      }
    };

    if (open && record) {
      fetchData();
    }
  }, [open, record]);

  useEffect(() => {
    setAvailableDoctors(doctors);
    console.log("Danh sách bác sĩ:", doctors);
  }, [doctors]);

  useEffect(() => {
    if (record) {
      const dob = record.patientProfileId?.dateOfBirth;

      const normalizedSlot =
        typeof record.scheduledTimeSlot === "string"
          ? normalizeTime(record.scheduledTimeSlot)
          : normalizeTime(record?.scheduledTimeSlot?.time || "");

      const exists = availableTimeSlots.some(
        (slot) =>
          normalizeTime(slot.timeSlotId.timeRange) === normalizedSlot
      );

      if (!exists && normalizedSlot) {
        setAvailableTimeSlots((prev) => [
          ...prev,
          {
            _id: "manual",
            timeSlotId: { timeRange: normalizedSlot },
          },
        ]);
      }

      setTimeout(() => {
        form.setFieldsValue({
          fullName: record.patientProfileId?.fullName || "",
          gender: record.patientProfileId?.gender || "",
          phoneNumber: record.patientProfileId?.phoneNumber || "",
          age: dob ? dayjs().diff(dayjs(dob), "year") : "",
          address: record.patientProfileId?.address
            ? `${record.patientProfileId.address.streetDetail}, ${record.patientProfileId.address.ward}, ${record.patientProfileId.address.district}, ${record.patientProfileId.address.province}`
            : "",
          doctorId: record.doctorId?._id || null,
          departmentId: record.departmentId?._id || null,
          scheduledDate: record.scheduledDate
            ? dayjs(record.scheduledDate)
            : null,
          scheduledTimeSlot: normalizedSlot,
          consultationType: record.consultationType || "OFFLINE",
          reasonForVisit: record.reasonForVisit || "",
        });
      }, 100);
    }
  }, [record, availableTimeSlots]);// ⚠️ KHÔNG truyền form ở đây để tránh re-render lặp




useEffect(() => {
  console.log("record:", record);
  console.log("scheduledTimeSlot:", record?.scheduledTimeSlot);
}, [record]);


  const handleDateChange = (date) => {
    const doctorId = form.getFieldValue("doctorId");
    const hinhThuc = form.getFieldValue("consultationType");
    if (!doctorId || !date || !hinhThuc) return;

    const schedule = workSchedules.find((s) => dayjs(s.date).isSame(date, "day"));
    const slots = schedule?.slots?.filter((slot) => slot.examinationType === hinhThuc) || [];
    setAvailableTimeSlots(slots);
    form.setFieldsValue({ scheduledTimeSlot: null });
  };

  const columnsMedicine = [
    { title: "STT", render: (_, __, index) => index + 1 },
    { title: "Tên thuốc", dataIndex: ["medication", "name"] },
    { title: "Liều lượng", dataIndex: "dosage" },
    { title: "Lần/ngày", dataIndex: "frequency" },
    { title: "Số ngày", dataIndex: "duration" },
    { title: "Ghi chú", dataIndex: "instructions" },
  ];

  return (
    <Modal open={open} onCancel={onCancel} footer={null} width={1000} centered title="Cập nhật phiếu khám bệnh">
      <Form layout="vertical" form={form}>
        <Row gutter={16}>
          <Col span={12}>
            <Typography.Title level={5}>Thông tin bệnh nhân</Typography.Title>
            <Row gutter={8}>
              <Col span={12}>
                <Form.Item label="Họ và tên" name="fullName">
                  <Input readOnly />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Giới tính" name="gender">
                  <Radio.Group disabled>
                    <Radio value="Nam">Nam</Radio>
                    <Radio value="Nữ">Nữ</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Số điện thoại" name="phoneNumber">
                  <Input readOnly />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Tuổi" name="age">
                  <Input readOnly />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item label="Địa chỉ" name="address">
                  <Input readOnly />
                </Form.Item>
              </Col>
            </Row>
          </Col>

          <Col span={12}>
            <Typography.Title level={5}>Thông tin đặt khám</Typography.Title>
            <Row gutter={8}>
              <Col span={12}>
                <Form.Item label="Hình thức khám" name="consultationType" rules={[{ required: true }]}>
                  <Select disabled={hasCompleted}>
                    {consultationTypes.map((t) => (
                      <Select.Option key={t.value} value={t.value}>
                        {t.label}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>

              <Col span={12}>
<Form.Item label="Chuyên khoa" name="departmentId" rules={[{ required: true }]}>
  <Select
    disabled={hasCompleted}
    onChange={(deptId) => {
      const filtered = doctors.filter((d) =>
        Array.isArray(d.departmentId)
          ? d.departmentId.some((dept) => dept._id === deptId)
          : d.departmentId?._id === deptId
      );
      setAvailableDoctors(filtered);
      form.setFieldsValue({ doctorId: null, scheduledDate: null, scheduledTimeSlot: null });
      setWorkSchedules([]);
      setAvailableTimeSlots([]);
    }}
  >
    {departments.map((dept) => (
      <Select.Option key={dept._id} value={dept._id}>
        {dept.name}
      </Select.Option>
    ))}
  </Select>
</Form.Item>

              </Col>

              <Col span={12}>
                <Form.Item label="Bác sĩ" name="doctorId" rules={[{ required: true }]}>
  <Select
    disabled={hasCompleted}
    onChange={(doctorId) => {
      fetchWorkSchedule(doctorId);
      form.setFieldsValue({ scheduledDate: null, scheduledTimeSlot: null });
      setAvailableTimeSlots([]);
    }}
  >
    {availableDoctors.map((doc) => (
      <Select.Option key={doc._id} value={doc._id}>
        {doc.fullName}
      </Select.Option>
    ))}
  </Select>
</Form.Item>

              </Col>
            </Row>

            <Row gutter={8}>
              <Col span={12}>
                <Form.Item label="Ngày khám" name="scheduledDate" rules={[{ required: true }]}>
                  <DatePicker
                    format="DD/MM/YYYY"
                    style={{ width: "100%" }}
                    disabled={hasCompleted}
                    onChange={handleDateChange}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
<Form.Item
  label="Khung giờ"
  name="scheduledTimeSlot"
  rules={[{ required: true, message: "Vui lòng chọn khung giờ" }]}
>
  <Spin spinning={loadingSlots}>
    <Select
      disabled={hasCompleted}  // ✅ Khóa lại nếu đã khám
      value={form.getFieldValue("scheduledTimeSlot")}
      onChange={(value) =>
        form.setFieldsValue({ scheduledTimeSlot: value })
      }
    >
      {availableTimeSlots.map((slot) => {
        const timeRange = normalizeTime(slot.timeSlotId.timeRange);
        return (
          <Select.Option key={slot._id} value={timeRange}>
            {slot.timeSlotId.timeRange}
          </Select.Option>
        );
      })}
    </Select>
  </Spin>
</Form.Item>




              </Col>
              <Col span={24}>
              <Form.Item label="Lý do khám" name="reasonForVisit">
              <Input.TextArea rows={3} disabled={hasCompleted} />
            </Form.Item>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Kết quả khám + Đơn thuốc giữ nguyên */}
        {hasCompleted && (
        <>
            <Typography.Title level={5} style={{ marginTop: 20 }}>
            Kết quả khám bệnh
            </Typography.Title>

            <Row gutter={16}>
            <Col span={12}>
                <Form.Item label="Chẩn đoán">
                <Input.TextArea value={record?.diagnosis || ""} readOnly rows={2} />
                </Form.Item>
            </Col>

            <Col span={12}>
                <Form.Item label="Tiền sử bệnh">
                <Input.TextArea value={record?.passMedicalHistory || ""} readOnly rows={2} />
                </Form.Item>
            </Col>
            </Row>

            <Form.Item label="Kết luận khám">
            <Input.TextArea value={record?.conclusion || ""} readOnly rows={2} />
            </Form.Item>

            {/* Đơn thuốc nếu có */}
            {record?.prescriptionId?.items?.length > 0 && (
            <>
                <Typography.Title level={5}>Đơn thuốc</Typography.Title>
                <Table
                columns={columnsMedicine}
                dataSource={record.prescriptionId.items}
                pagination={false}
                size="small"
                bordered
                rowKey={(item, idx) => idx}
                />
            </>
            )}
        </>
        )}
        
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <Space>
            <Button onClick={onCancel}>Hủy bỏ</Button>
            <Button
              type="primary"
              onClick={() => {
                form.validateFields().then(onOk).catch(() => message.error("Vui lòng kiểm tra thông tin"));
              }}
            >
              Cập nhật
            </Button>
          </Space>
        </div>
      </Form>
    </Modal>
  );
};

export default EditMedicalExaminationModal;
