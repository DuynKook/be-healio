import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  message,
} from "antd";
import dayjs from "dayjs";
import {
  getAvailableDates,
  getAvailableTimeSlots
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

  const hasCompleted = record?.status === "completed";

  const fetchWorkSchedule = async (doctorId, consultationType, selectedDateStr = null) => {
    setLoadingSlots(true);
    try {
      // Lấy ngày khả dụng
      const resDates = await getAvailableDates(doctorId, consultationType);
      const validDates = resDates?.data || [];
      setAvailableDates(validDates);

      // Nếu có ngày chọn trước thì load slot
      if (selectedDateStr) {
        const resSlots = await getAvailableTimeSlots(doctorId, selectedDateStr, consultationType);
        let slots = resSlots?.data || [];

        // Thêm slot cũ nếu không có trong danh sách
        if (record?.scheduledTimeSlot && 
            !slots.some(s => s.time === record.scheduledTimeSlot)) {
          slots = [{ time: record.scheduledTimeSlot, disabled: true }, ...slots];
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
      const resSlots = await getAvailableTimeSlots(doctorId, selectedDateStr, consultationType);
      console.log(resSlots);
      let slots = resSlots?.data || [];

      if (record?.scheduledTimeSlot && 
          !slots.some(s => s.time === record.scheduledTimeSlot)) {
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
      const deptId = typeof record.departmentId === "object" ? record.departmentId._id : record.departmentId;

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
          departmentId: deptId,
          doctorId: record.doctorId?._id,
          consultationType: record.consultationType,
          scheduledDate: record.scheduledDate ? dayjs(record.scheduledDate) : null,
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
      title="Cập nhật phiếu khám bệnh"
      onCancel={onCancel}
      onOk={() => {
    form.submit();  // gọi submit form để kích hoạt onFinish của Form
  }}
      okText="Lưu"
      cancelText="Hủy"
    >
      <Form form={form} layout="vertical" onFinish={onOk}> 
        <Form.Item label="Chuyên khoa" name="departmentId" rules={[{ required: true, message: "Vui lòng chọn chuyên khoa" }]}>
          <Select
            disabled={hasCompleted}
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

        <Form.Item label="Bác sĩ" name="doctorId" rules={[{ required: true, message: "Vui lòng chọn bác sĩ" }]}>
          <Select
            disabled={hasCompleted}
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

        <Form.Item label="Hình thức khám" name="consultationType" rules={[{ required: true, message: "Vui lòng chọn hình thức khám" }]}>
          <Select disabled={hasCompleted} onChange={handleDoctorOrTypeChange}>
            <Select.Option value="OFFLINE">Khám trực tiếp</Select.Option>
            <Select.Option value="ONLINE">Khám online</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item label="Ngày khám" name="scheduledDate" rules={[{ required: true, message: "Vui lòng chọn ngày khám" }]}>
          <DatePicker
            format="DD/MM/YYYY"
            style={{ width: "100%" }}
            disabled={hasCompleted}
            onChange={handleDateChange}
            disabledDate={(current) => {
              const formatted = current.format("YYYY-MM-DD");
              return !availableDates.includes(formatted);
            }}
          />
        </Form.Item>

<Form.Item
  name="scheduledTimeSlot"
  label="Khung giờ"
  rules={[{ required: true, message: "Vui lòng chọn khung giờ" }]}
>
  <Select placeholder="Chọn khung giờ" disabled={hasCompleted}>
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


        <Form.Item label="Lý do khám" name="reasonForVisit" rules={[{ required: true, message: "Vui lòng nhập lý do khám" }]}>
          <Input.TextArea disabled={hasCompleted} rows={3} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default EditMedicalExaminationModal;
