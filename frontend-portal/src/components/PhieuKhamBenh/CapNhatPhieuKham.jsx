import React, { useEffect, useState } from "react";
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
import dayjs from "dayjs";
import {
  getAvailableDates,
  getAvailableTimeSlots,
} from "../../services/patient/patient.services";

const EditMedicalExaminationModal = ({
  open,
  onOk,
  onCancel,
  form,
  record,
  doctors,
  departments,
}) => {
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [availableDates, setAvailableDates] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const hascompleted = record?.status === "completed";

  const fetchWorkSchedule = async (
    doctorId,
    consultationType,
    selectedDateStr = null
  ) => {
    setLoadingSlots(true);
    try {
      // Lấy ngày khả dụng
      const resDates = await getAvailableDates(doctorId, consultationType);
      const validDates = resDates?.data || [];
      setAvailableDates(validDates);

      // Nếu có ngày chọn trước thì load slot
      if (selectedDateStr) {
        const resSlots = await getAvailableTimeSlots(
          doctorId,
          selectedDateStr,
          consultationType
        );
        let slots = resSlots?.data || [];

        // Thêm slot cũ nếu không có trong danh sách
        if (
          record?.scheduledTimeSlot &&
          !slots.some((s) => s.time === record.scheduledTimeSlot)
        ) {
          slots = [
            { time: record.scheduledTimeSlot, disabled: true },
            ...slots,
          ];
        }

        setAvailableTimeSlots(slots);
      } else {
        setAvailableTimeSlots([]);
      }
    } catch (err) {
      message.error("Không lấy được lịch bác sĩ");
      setAvailableDates([]);
      setAvailableTimeSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleDepartmentChange = (deptId) => {
    const filtered = doctors.filter((d) =>
      Array.isArray(d.departmentId)
        ? d.departmentId.some((dept) => dept._id === deptId)
        : d.departmentId?._id === deptId
    );
    setAvailableDoctors(filtered);

    form.setFieldsValue({
      doctorId: undefined,
      scheduledDate: undefined,
      scheduledTimeSlot: undefined,
    });
    setAvailableTimeSlots([]);
    setAvailableDates([]);
  };

  const handleDoctorOrTypeChange = () => {
    const doctorId = form.getFieldValue("doctorId");
    const consultationType = form.getFieldValue("consultationType");

    if (doctorId && consultationType) {
      fetchWorkSchedule(doctorId, consultationType);
      form.setFieldsValue({
        scheduledDate: undefined,
        scheduledTimeSlot: undefined,
      });
      setAvailableTimeSlots([]);
    }
  };

  const handleDateChange = async (date) => {
    const doctorId = form.getFieldValue("doctorId");
    const consultationType = form.getFieldValue("consultationType");
    console.log("Query params:", { doctorId, consultationType });

    if (!date || !consultationType || !doctorId) return;

    const selectedDateStr = dayjs(date).format("YYYY-MM-DD");

    try {
      const resSlots = await getAvailableTimeSlots(
        doctorId,
        selectedDateStr,
        consultationType
      );
      console.log(resSlots);
      let slots = resSlots?.data || [];

      if (
        record?.scheduledTimeSlot &&
        !slots.some((s) => s.time === record.scheduledTimeSlot)
      ) {
        slots = [{ time: record.scheduledTimeSlot, disabled: true }, ...slots];
      }

      setAvailableTimeSlots(slots);
      form.setFieldsValue({ scheduledTimeSlot: null });
    } catch {
      setAvailableTimeSlots([]);
    }
  };

  useEffect(() => {
    if (record && doctors.length > 0) {
      const deptId =
        typeof record.departmentId === "object"
          ? record.departmentId._id
          : record.departmentId;
      const patient = record.patientProfileId || {};
      const dob = patient.dateOfBirth || patient.dob; // tên trường ngày sinh có thể khác

      const age = dob ? dayjs().diff(dayjs(dob), "year") : "";
      const address = patient.address
        ? [
            patient.address.streetDetail,
            patient.address.ward,
            patient.address.district,
            patient.address.province,
          ]
            .filter(Boolean) // loại bỏ phần null/undefined
            .join(", ")
        : "";
      const filtered = doctors.filter((doc) => {
        if (Array.isArray(doc.departmentId)) {
          return doc.departmentId.some((d) =>
            typeof d === "object" ? d._id === deptId : d === deptId
          );
        } else {
          return typeof doc.departmentId === "object"
            ? doc.departmentId._id === deptId
            : doc.departmentId === deptId;
        }
      });

      setAvailableDoctors(filtered);

      setTimeout(() => {
        form.setFieldsValue({
          fullName: patient.fullName || "",
          gender: patient.gender === true ? "1" : "0",
          phoneNumber: patient.phoneNumber || "",
          age,
          address,

          departmentId: deptId,
          doctorId: record.doctorId?._id,
          consultationType: record.consultationType,
          scheduledDate: record.scheduledDate
            ? dayjs(record.scheduledDate)
            : null,
          scheduledTimeSlot: record.scheduledTimeSlot,
          symptoms: record.symptoms,
          reasonForVisit: record.reasonForVisit || "",
        });
      }, 100);
    }
  }, [record, doctors]);

  useEffect(() => {
    if (
      open &&
      record?.doctorId?._id &&
      record?.scheduledDate &&
      record?.consultationType
    ) {
      const selectedDateStr = dayjs(record.scheduledDate).format("YYYY-MM-DD");
      fetchWorkSchedule(
        record.doctorId._id,
        record.consultationType,
        selectedDateStr
      );
    }
  }, [open, record]);

  return (
    <Modal
      open={open}
      title={
        <div style={{ textAlign: "center", width: "100%", fontSize: "20px" }}>
          Cập nhật phiếu khám bệnh
        </div>
      }
      onCancel={onCancel}
      width={1000}
      footer={null}
    >
      <Form form={form} layout="vertical" onFinish={onOk}>
        <Row gutter={16}>
          <Col span={12}>
            <Typography.Title level={5}>Thông tin bệnh nhân</Typography.Title>
            <Row gutter={8}>
              <Col span={12}>
                <Form.Item label="Họ và tên" name="fullName" hasFeedback>
                  <Input readOnly />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Giới tính" name="gender" hasFeedback>
                  <Radio.Group disabled>
                    <Radio value="1">Nam</Radio>
                    <Radio value="0">Nữ</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Số điện thoại" name="phoneNumber" hasFeedback>
                  <Input readOnly />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Tuổi" name="age" hasFeedback>
                  <Input readOnly />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item label="Địa chỉ" name="address" hasFeedback>
                  <Input readOnly />
                </Form.Item>
              </Col>
            </Row>
          </Col>
          <Col span={12}>
            <Typography.Title level={5}>Thông tin đặt khám</Typography.Title>
            <Row gutter={8}>
              <Col span={12}>
                <Form.Item
                  label="Chuyên khoa"
                  name="departmentId"
                  rules={[
                    { required: true, message: "Vui lòng chọn chuyên khoa" },
                  ]}
                  hasFeedback
                >
                  <Select
                    disabled={hascompleted}
                    placeholder="Chọn chuyên khoa"
                    onChange={handleDepartmentChange}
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
                <Form.Item
                  label="Bác sĩ"
                  name="doctorId"
                  rules={[{ required: true, message: "Vui lòng chọn bác sĩ" }]}
                  hasFeedback
                >
                  <Select
                    disabled={hascompleted}
                    placeholder="Chọn bác sĩ"
                    onChange={handleDoctorOrTypeChange}
                  >
                    {availableDoctors.map((doc) => (
                      <Select.Option key={doc._id} value={doc._id}>
                        {doc.fullName}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item
                  label="Hình thức khám"
                  name="consultationType"
                  rules={[
                    { required: true, message: "Vui lòng chọn hình thức khám" },
                  ]}
                  hasFeedback
                >
                  <Select
                    disabled={hascompleted}
                    onChange={handleDoctorOrTypeChange}
                  >
                    <Select.Option value="offline">
                      Khám trực tiếp
                    </Select.Option>
                    <Select.Option value="online">Khám online</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={8}>
              <Col span={12}>
                <Form.Item
                  label="Ngày khám"
                  name="scheduledDate"
                  rules={[
                    { required: true, message: "Vui lòng chọn ngày khám" },
                  ]}
                  hasFeedback
                >
                  <DatePicker
                    format="DD/MM/YYYY"
                    style={{ width: "100%" }}
                    disabled={hascompleted}
                    onChange={handleDateChange}
                    disabledDate={(current) => {
                      const formatted = current.format("YYYY-MM-DD");
                      return !availableDates.includes(formatted);
                    }}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item
                  name="scheduledTimeSlot"
                  label="Khung giờ"
                  rules={[
                    { required: true, message: "Vui lòng chọn khung giờ" },
                  ]}
                  hasFeedback
                >
                  <Select placeholder="Chọn khung giờ" disabled={hascompleted}>
                    {availableTimeSlots.map((slot) => (
                      <Select.Option
                        key={slot._id}
                        value={slot.time}
                        disabled={slot.disabled || false}
                      >
                        {slot.time}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>

              <Col span={24}>
                <Form.Item
                  label="Lý do khám"
                  name="reasonForVisit"
                  rules={[
                    { required: true, message: "Vui lòng nhập lý do khám" },
                  ]}
                  hasFeedback
                >
                  <Input.TextArea disabled={hascompleted} rows={3} />
                </Form.Item>
              </Col>
            </Row>
          </Col>
        </Row>
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <Space>
            <Button onClick={onCancel}>Hủy bỏ</Button>
            <Button type="primary" htmlType="submit">
              Cập nhật
            </Button>
          </Space>
        </div>
      </Form>
    </Modal>
  );
};

export default EditMedicalExaminationModal;
