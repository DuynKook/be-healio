import React, { useEffect, useState } from "react";
import {
  Modal,
  Button,
  Spin,
  notification,
  Input,
  Divider,
  Radio,
  message,
  Row,
  Col,
  Typography,
  Space,
} from "antd";
import {
  CalendarOutlined,
  ClockCircleOutlined,
  UserOutlined,
  PhoneOutlined,
  MailOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import dayjs from "dayjs";
import "dayjs/locale/vi";

import "./Booking.css"; // Assuming you have a CSS file for styling
import { fetchWorkScheduleByDoctor } from "../../../services/workSchedule.api";
import { handleCreateAppointment } from "../../../services/medicationRecord.api";
import { sendAppointmentConfirmationEmail } from "../../../services/email.api";
import { fetchPriceByDepartment } from "../../../services/priceList.api";

dayjs.locale("vi");

const { Title, Text } = Typography;

const ModalBooking = ({ open, onClose, record }) => {
  const dispatch = useDispatch();
  const [priceList, setPriceList] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [reason, setReason] = useState("");

  const user = useSelector((state) => state.account.user);
  record = record || {};
  console.log("Record in ModalBooking:", record);

  const [selected, setSelected] = useState({
    date: null,
    hinhThuc: "offline", // ← mặc định là khám tại bệnh viện
    timeSlot: "",
  });
  const fetchDoctorSchedule = async (doctorId) => {
    setLoading(true);
    try {
      const res = await fetchWorkScheduleByDoctor(user._id);
      setSchedule(res.data || []);
      const priceRes = await fetchPriceByDepartment(record.departmentId._id);
      console.log("Price list:", priceRes.data);
      setPriceList(priceRes.data || []);
    } catch (error) {
      console.error("Error fetching doctor schedule:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!record?.doctorId?._id) return;
    fetchDoctorSchedule(record.doctorId._id);
  }, [record?.doctorId]);

  const handleBooking = async () => {
    setLoadingSubmit(true);
    try {
      if (!reason) {
        message.warning("Vui lòng nhập lý do khám.");
        return;
      }

      const priceObj = priceList.find(
        (p) => p.examinationType === selected.hinhThuc
      );
      const price = priceObj?.price || 0;
      const amountpaid = Math.floor(price * 0.3);
      const fixedDate = new Date(selected.date);
      fixedDate.setHours(0, 0, 0, 0);
      const payload = {
        patientId: record._id,
        doctorId: user._id,
        scheduledDate: moment(selected.date).format("YYYY-MM-DD"),
        scheduledTimeSlot: selected.timeSlot,
        reasonForVisit: reason,
        paymentMethod: "cash",
        price,
        amountpaid,
        consultationType: selected.hinhThuc,
        departmentId: record.departmentId._id,
      };
      console.log("Submit Payload", {
        ...payload,
        dateType: typeof selected.date,
        dateStr: selected.date?.toString(),
      });

      const res = await handleCreateAppointment(payload);
      console.log("Booking response:", res);
      const examination = res?.data;

      await sendAppointmentConfirmationEmail({
        email: record?.patientProfileId?.email,
        hoTen: record?.patientProfileId?.fullName,
        ngayKham: moment(selected.date).format("DD/MM/YYYY"),
        gioKham: selected.timeSlot,
        hinhThucKham:
          selected.hinhThuc === "online" ? "Khám online" : "Khám tại bệnh viện",
        tenBacSi: user?.fullName,
        khoa: record?.departmentId?.name || "Chưa rõ",
        diaChi: examination?.clinicAddress || "Chưa rõ",
        soThuTu: examination?.queueNumber || "N/A",
      });

      notification.success({
        message: "Thành công",
        description: "Đặt lịch khám thành công và đã gửi email xác nhận.",
      });

      onClose();
    } catch (err) {
      notification.error({
        message: "Lỗi",
        description: err?.response?.data?.message || "Đặt lịch khám thất bại.",
      });
    } finally {
      setLoadingSubmit(false);
    }
  };

  const todayPlus3 = moment().add(3, "days").startOf("day");

  const availableDates = schedule
    .map((s) => moment(s.date))
    .filter((m) => m.isSameOrAfter(todayPlus3, "day"))
    .map((m) => m.toDate());
  const selectedDateStr = moment(selected.date).format("YYYY-MM-DD");

  const availableSlots = (
    schedule.find(
      (s) => moment(s.date).format("YYYY-MM-DD") === selectedDateStr
    )?.slots || []
  ).filter((slot) => slot.examinationType === selected.hinhThuc);

  const handleDateChange = (date) => {
    setSelected((prev) => ({ ...prev, date }));
  };

  return (
    <Modal
      title="ĐẶT LỊCH KHÁM"
      open={open}
      onCancel={onClose}
      footer={null}
      width={750}
      className="centered-title-modal"
    >
      <Divider />
      {loading ? (
        <Spin />
      ) : (
        <div className="modal-booking-content">
          <Row gutter={[16, 12]}>
            <Col span={12}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <UserOutlined />
                <Text strong>Họ tên:</Text>
                <Text>{record?.patientProfileId?.fullName}</Text>
              </div>
            </Col>

            <Col span={12}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <PhoneOutlined />
                <Text strong>SĐT:</Text>
                <Text>{record?.patientProfileId?.phoneNumber}</Text>
              </div>
            </Col>

            <Col span={24}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <MailOutlined />
                <Text strong>Email:</Text>
                <Text>{record?.patientProfileId?.email}</Text>
              </div>
            </Col>
          </Row>

          <Divider />

          <Row gutter={12} align="middle" style={{ marginBottom: 16 }}>
            <Col flex="auto">
              <DatePicker
                selected={selected.date}
                onChange={handleDateChange}
                dateFormat="dd/MM/yyyy"
                locale="vi"
                includeDates={availableDates}
                placeholderText="Chọn ngày khám"
                className="custom-datepicker"
                showYearDropdown
                scrollableMonthYearDropdown
                showMonthDropdown
                dropdownMode="select"
                showPopperArrow={false}
                customInput={
                  <Input
                    prefix={<CalendarOutlined />}
                    style={{ width: "100%" }}
                  />
                }
              />
            </Col>
            <Col>
              <Radio.Group
                buttonStyle="solid"
                value={selected.hinhThuc}
                onChange={(e) =>
                  setSelected((prev) => ({
                    ...prev,
                    hinhThuc: e.target.value,
                    timeSlot: "",
                  }))
                }
              >
                <Radio.Button value="offline">Khám tại bệnh viện</Radio.Button>
                <Radio.Button value="online">Khám trực tuyến</Radio.Button>
              </Radio.Group>
            </Col>
          </Row>

          <Divider />

          <Title level={5}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ClockCircleOutlined /> Chọn khung giờ
            </div>
          </Title>
          <div className="time-slots" style={{ marginBottom: 16 }}>
            {availableSlots.length === 0 ? (
              <Text type="secondary" style={{ color: "red" }}>
                Không có khung giờ khả dụng
              </Text>
            ) : (
              <Space wrap>
                {availableSlots.map((slot) => (
                  <Button
                    key={slot._id}
                    disabled={slot.status !== "available"}
                    type={
                      selected.timeSlot === slot.timeSlotId.timeRange
                        ? "primary"
                        : "default"
                    }
                    onClick={() =>
                      setSelected((prev) => ({
                        ...prev,
                        timeSlot: slot.timeSlotId.timeRange,
                      }))
                    }
                  >
                    {slot.timeSlotId.timeRange}
                  </Button>
                ))}
              </Space>
            )}
          </div>

          <Divider />

          <Input.TextArea
            rows={3}
            placeholder="Nhập lý do khám bệnh..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            prefix={<InfoCircleOutlined />}
          />

          <Divider />

          <Button
            type="primary"
            icon={<CalendarOutlined />}
            block
            onClick={handleBooking}
            loading={loadingSubmit}
            disabled={
              !selected.timeSlot || !selected.date || !selected.hinhThuc
            }
          >
            Xác nhận đặt lịch
          </Button>
        </div>
      )}
    </Modal>
  );
};

export default ModalBooking;
