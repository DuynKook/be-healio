import {
  Button,
  Calendar,
  Card,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  Modal,
  Popover,
  Row,
  Select,
  Space,
  Table,
  Tag,
  message,
} from "antd";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { useEffect, useState, useCallback, useMemo } from "react";
import "./DoctorWorkSchedule.scss";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import utc from "dayjs/plugin/utc";
import { getUserById } from "services/user.api";
import { getAllTruongKhoa } from "services/user.api";
import { fetchAllTimeSlots } from "services/timeSlot.api";
import {
  createWorkSchedule,
  fetchWorkScheduleByDoctor,
} from "services/workSchedule.api";
import { sendEmailSchedule } from "services/email.api";

dayjs.locale("vi");
dayjs.extend(utc);

const STATUS_LABELS = {
  available: "Còn trống",
  booked: "Đã đặt",
  unavailable: "Không khả dụng",
};

const EXAM_STATUS_LABELS = {
  pending: "Chờ khám",
  in_progress: "Đang khám",
  completed: "Đã khám",
  cancelled: "Đã hủy",
};

const TYPE_MAP = {
  offline: { label: "Trực tiếp tại bệnh viện", color: "green" },
  online: { label: "Trực tuyến", color: "blue" },
};

const EXAM_STATUS_COLOR = {
  completed: "green",
  cancelled: "red",
  pending: "orange",
  in_progress: "orange",
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DoctorWorkSchedule = () => {
  const [form] = Form.useForm();
  const user = useSelector((state) => state.account.user);

  const [doctor, setDoctor] = useState({});
  const [timeSlots, setTimeSlots] = useState([]);
  const [workSchedules, setWorkSchedules] = useState([]);

  const [selectedWeek, setSelectedWeek] = useState(dayjs().startOf("week"));
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [selectedType, setSelectedType] = useState(null);
  const [selectedTimes, setSelectedTimes] = useState([]);
  const [disabledSlots, setDisabledSlots] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mailContent, setMailContent] = useState("");
  const [mailSubject, setMailSubject] = useState("");
  const [receiverEmail, setReceiverEmail] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userOptions, setUserOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Touched states for form validation feedback
  const [touched, setTouched] = useState({
    email: false,
    subject: false,
    content: false,
  });

  // Fetch doctor info & TruongKhoa on mount
  useEffect(() => {
    (async () => {
      try {
        const doctorRes = await getUserById(user._id);
        if (doctorRes?.data) setDoctor(doctorRes.data);

        const coordRes = await getAllTruongKhoa();
        if (coordRes?.data) {
          const opts = coordRes.data.map(({ fullName, email, _id }) => ({
            label: `${fullName} (${email})`,
            value: _id,
            email,
          }));
          setUserOptions(opts);
        }

        const timeRes = await fetchAllTimeSlots();
        if (timeRes?.data) {
          const sorted = [...timeRes.data].sort((a, b) =>
            dayjs(a.timeRange, "HH:mm").isBefore(dayjs(b.timeRange, "HH:mm"))
              ? -1
              : 1
          );
          setTimeSlots(sorted);
        }
      } catch (error) {
        console.error("Init data fetch error:", error);
      }
    })();
  }, [user._id]);

  // Fetch work schedules when doctor or week changes
  useEffect(() => {
    if (!doctor._id) return;
    (async () => {
      try {
        const res = await fetchWorkScheduleByDoctor(doctor._id);
        console.log("Fetched work schedules:", res);
        setWorkSchedules(res?.data || []);
      } catch (error) {
        console.error("Error fetching work schedule:", error);
      }
    })();
  }, [doctor._id, selectedWeek]);

  // Update selectedTimes & disabledSlots based on selectedDate & selectedType & workSchedules
  useEffect(() => {
    if (!selectedDate || !selectedType) {
      setSelectedTimes([]);
      setDisabledSlots([]);
      return;
    }
    const dateStr = selectedDate.format("YYYY-MM-DD");
    const matchedSchedule = workSchedules.find(
      (w) => dayjs(w.date).local().format("YYYY-MM-DD") === dateStr
    );
    const slots = matchedSchedule?.slots || [];

    const active = slots
      .filter((s) => s.examinationType === selectedType)
      .map((s) => s.timeSlotId?._id);
    const disabled = slots
      .filter((s) => s.examinationType !== selectedType)
      .map((s) => s.timeSlotId?._id);

    setSelectedTimes(active || []);
    setDisabledSlots(disabled || []);
  }, [selectedDate, selectedType, workSchedules]);

  const { columns, data } = useMemo(() => {
    const startOfWeek = selectedWeek.startOf("week");
    const days = Array.from({ length: 7 }, (_, i) => startOfWeek.add(i, "day"));
    const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

    const cols = [
      {
        title: "Khung giờ",
        dataIndex: "timeRange",
        key: "timeRange",
        fixed: "left",
      },
      ...days.map((day) => ({
        title: `${capitalize(day.format("dddd"))}, ${day.format("DD/MM")}`,
        dataIndex: day.format("YYYY-MM-DD"),
        key: day.format("YYYY-MM-DD"),
        render: (slots) => (
          <Space direction="vertical">
            {slots?.map((slot, idx) => (
              <SlotCell key={idx} slot={slot} />
            ))}
          </Space>
        ),
      })),
    ];

    const rows = timeSlots.map((slot) => {
      const row = { key: slot._id, timeRange: slot.timeRange };
      days.forEach((day) => {
        const dateStr = day.format("YYYY-MM-DD");
        const schedule = workSchedules.find(
          (w) => dayjs(w.date).local().format("YYYY-MM-DD") === dateStr
        );

        const uniqueSlots =
          schedule?.slots?.filter((s) => s.timeSlotId?._id === slot._id) || [];

        const deduped = [];
        const seen = new Set();
        uniqueSlots.forEach((s) => {
          const key = `${s.timeSlotId?._id}-${s.examinationType}`;
          if (!seen.has(key)) {
            seen.add(key);
            deduped.push(s);
          }
        });

        row[dateStr] = deduped;
      });
      return row;
    });

    return { columns: cols, data: rows };
  }, [selectedWeek, timeSlots, workSchedules]);

  // Handlers
  const changeWeek = useCallback(
    (direction) => {
      setSelectedWeek((prev) =>
        direction === "prev" ? prev.subtract(1, "week") : prev.add(1, "week")
      );
    },
    [setSelectedWeek]
  );

  const handleCreateSchedule = async () => {
    if (
      !doctor._id ||
      !selectedDate ||
      !selectedType ||
      !selectedTimes.length
    ) {
      return message.error(
        "Vui lòng chọn đầy đủ thông tin để tạo lịch làm việc."
      );
    }
    try {
      const scheduleData = {
        doctorId: doctor._id,
        date: selectedDate.startOf("day").add(7, "hour").toDate(),
        slots: selectedTimes.map((id) => ({
          timeSlotId: id,
          examinationType: selectedType,
          status: "available",
        })),
      };
      await createWorkSchedule(scheduleData);
      message.success("Tạo lịch làm việc thành công");
      const updatedSchedules = await fetchWorkScheduleByDoctor(doctor._id);
      setWorkSchedules(updatedSchedules?.data || []);
    } catch (error) {
      console.error(error);
      message.error("Lỗi khi tạo lịch làm việc");
    }
  };

  const resetEmailForm = () => {
    setReceiverEmail("");
    setSelectedUserId(null);
    setMailSubject("");
    setMailContent("");
    setTouched({ email: false, subject: false, content: false });
  };

  const stripHtml = (html) => {
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  };

  const handleSendEmail = async () => {
    if (isLoading) return;

    setTouched({ email: true, subject: true, content: true });

    if (
      (!receiverEmail && !selectedUserId) ||
      (receiverEmail && !emailRegex.test(receiverEmail)) ||
      !mailSubject.trim() ||
      !stripHtml(mailContent).trim()
    ) {
      return message.error("Vui lòng điền đầy đủ thông tin email hợp lệ.");
    }

    setIsLoading(true);
    try {
      await sendEmailSchedule({
        email: receiverEmail,
        subject: mailSubject,
        message: mailContent,
      });
      message.success("Email đã được gửi thành công!");
      setIsModalOpen(false);
      resetEmailForm();
    } catch (error) {
      console.error("Error sending email:", error);
      message.error("Gửi email thất bại.");
    } finally {
      setIsLoading(false);
    }
  };

  const SlotCell = ({ slot }) => {
    const typeInfo = TYPE_MAP[slot.examinationType] || {};
    const exams = Array.isArray(slot.examinationIds)
      ? slot.examinationIds
      : slot.examinationId
      ? [slot.examinationId]
      : [];

    // Nền nhạt nhạt kiểu Guardian
    let bgColor = "#f0f9f0"; // offline xanh lá nhạt
    if (slot.examinationType === "online") bgColor = "#f0f5ff"; // online xanh dương nhạt
    if (slot.status === "booked") bgColor = "#fff1f0"; // đã đặt nền đỏ nhạt

    const textColor = slot.status === "booked" ? "red" : "inherit";

    return (
      <div
        style={{
          marginBottom: 4,
          borderRadius: 8,
          border: `1px solid ${typeInfo.color}`,
          background: bgColor,
          padding: 6,
          minWidth: 120,
          color: textColor,
          boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: 4 }}>
          {typeInfo.label} - {STATUS_LABELS[slot.status]}
        </div>

        {exams.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {exams.map((exam, idx) => (
              <Tag
                key={idx}
                color={EXAM_STATUS_COLOR[exam.status] || "orange"}
                style={{ fontSize: 12 }}
              >
                {exam.patientProfileId?.fullName || "Chưa có bệnh nhân"} -{" "}
                {EXAM_STATUS_LABELS[exam.status] || exam.status}
              </Tag>
            ))}
          </div>
        ) : (
          <Tag color="default" style={{ marginTop: 4 }}>
            Chưa có bệnh nhân
          </Tag>
        )}
      </div>
    );
  };

  return (
    <>
      {/* <Row>
        <Col
          span={24}
          style={{ padding: "10px 0 30px", fontSize: 20, textAlign: "center" }}
        >
          <span style={{ fontWeight: 550, color: "#2A95BF" }}>
            ĐĂNG KÝ LỊCH LÀM VIỆC
          </span>
        </Col>
      </Row>

      <Form form={form} onFinish={handleCreateSchedule}>
        <Row gutter={[16, 16]} justify="center">
          <Col span={8}>
            <Form.Item
              label="Chọn ngày"
              name="date"
              rules={[{ required: true, message: "Vui lòng chọn ngày!" }]}
            >
              <DatePicker
                value={selectedDate}
                onChange={(date) => {
                  setSelectedDate(date);
                  setSelectedTimes([]);
                }}
                format="DD/MM/YYYY"
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item
              label="Hình thức khám"
              name="type"
              rules={[
                { required: true, message: "Vui lòng chọn hình thức khám!" },
              ]}
            >
              <Select
                value={selectedType}
                onChange={(value) => {
                  setSelectedType(value);
                  setSelectedTimes([]);
                }}
                placeholder="Chọn hình thức"
              >
                <Select.Option value="offline">Chuyên khoa</Select.Option>
                <Select.Option value="online">Trực tuyến</Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={[16, 16]} justify="center">
          {timeSlots.map(({ _id, timeRange }) => {
            const disabled =
              !selectedDate || !selectedType || disabledSlots.includes(_id);
            const selected = selectedTimes.includes(_id);

            return (
              <Col key={_id} span={3}>
                <Button
                  type={selected ? "primary" : "default"}
                  style={
                    selected
                      ? {
                          backgroundColor: "#1890ff",
                          borderColor: "#1890ff",
                          color: "#fff",
                        }
                      : undefined
                  }
                  disabled={disabled}
                  block
                  onClick={() =>
                    setSelectedTimes((prev) =>
                      prev.includes(_id)
                        ? prev.filter((id) => id !== _id)
                        : [...prev, _id]
                    )
                  }
                >
                  {timeRange}
                </Button>
              </Col>
            );
          })}
        </Row>

        <Row justify="center" style={{ marginTop: 20 }}>
          <Button
            type="primary"
            htmlType="submit"
            style={{ width: 200, height: 40, backgroundColor: "#2A95BF" }}
          >
            LƯU LỊCH
          </Button>
        </Row>
      </Form>

      <Divider /> */}

      <Row>
        <Col
          span={24}
          style={{ padding: "10px 0 20px", fontSize: 20, textAlign: "center" }}
        >
          <span style={{ fontWeight: 550, color: "#2A95BF" }}>
            LỊCH LÀM VIỆC
          </span>
        </Col>
      </Row>

      <Row justify="center" gutter={[16, 16]} align="middle">
        <Col span={14}>
          <Row justify="center" gutter={[16, 16]} align="middle">
            <Col>
              <Button onClick={() => changeWeek("prev")}>Tuần trước</Button>
            </Col>
            <Col>
              <DatePicker
                value={selectedDate}
                onChange={(date) => setSelectedDate(date)}
                format="DD/MM/YYYY"
                style={{ width: "100%" }}
                disabledDate={(current) =>
                  current < selectedWeek || current > selectedWeek.endOf("week")
                }
              />
            </Col>
            <Col>
              <Button onClick={() => setSelectedWeek(dayjs().startOf("week"))}>
                Tuần này
              </Button>
            </Col>
            <Col>
              <Button onClick={() => changeWeek("next")}>Tuần sau</Button>
            </Col>
          </Row>
        </Col>

        <Col span={10}>
          <Button
            type="primary"
            onClick={() => setIsModalOpen(true)}
            style={{ height: 40, width: "auto", backgroundColor: "#2A95BF" }}
          >
            Gửi mail điều chỉnh lịch làm việc
          </Button>
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={data}
        bordered
        pagination={false}
        scroll={{ x: "max-content" }}
        style={{ marginTop: 20, marginBottom: 100 }}
      />

      <Modal
        title={
          <div style={{ textAlign: "center", width: "100%" }}>
            GỬI MAIL ĐIỀU CHỈNH LỊCH LÀM VIỆC
          </div>
        }
        open={isModalOpen}
        onCancel={() => {
          resetEmailForm();
          setIsModalOpen(false);
        }}
        footer={null}
        width={800}
      >
        <Form layout="vertical">
          <Form.Item
            label="Email người nhận"
            required
            validateStatus={
              touched.email &&
              ((!receiverEmail && !selectedUserId) ||
                (receiverEmail && !emailRegex.test(receiverEmail)))
                ? "error"
                : ""
            }
            help={
              touched.email &&
              (!receiverEmail && !selectedUserId
                ? "Vui lòng nhập email hoặc chọn từ danh sách"
                : receiverEmail && !emailRegex.test(receiverEmail)
                ? "Email không hợp lệ"
                : "")
            }
          >
            <Input
              value={receiverEmail}
              onChange={(e) => {
                setReceiverEmail(e.target.value);
                setSelectedUserId(null);
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
              placeholder="Nhập email người nhận"
            />
          </Form.Item>

          <Form.Item label="Hoặc chọn từ danh sách người dùng">
            <Select
              showSearch
              placeholder="Tìm kiếm điều phối viên theo tên"
              value={selectedUserId}
              onChange={(value) => {
                setSelectedUserId(value);
                const sel = userOptions.find((u) => u.value === value);
                setReceiverEmail(sel?.email || "");
              }}
              options={userOptions}
              filterOption={(input, option) =>
                option?.label.toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>

          <Form.Item
            label="Tiêu đề email"
            required
            validateStatus={
              touched.subject && !mailSubject.trim() ? "error" : ""
            }
            help={
              touched.subject && !mailSubject.trim()
                ? "Vui lòng nhập tiêu đề email"
                : ""
            }
          >
            <Input
              value={mailSubject}
              onChange={(e) => setMailSubject(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, subject: true }))}
              placeholder="Ví dụ: Yêu cầu điều chỉnh lịch làm việc tuần sau"
              style={{ color: "#8e9091ff" }}
            />
          </Form.Item>

          <Form.Item
            label="Nội dung email"
            required
            validateStatus={
              touched.content && !stripHtml(mailContent).trim() ? "error" : ""
            }
            help={
              touched.content && !stripHtml(mailContent).trim()
                ? "Vui lòng nhập nội dung email"
                : ""
            }
          >
            <CKEditor
              editor={ClassicEditor}
              data={mailContent}
              onReady={(editor) => {
                editor.editing.view.document.on("focus", () =>
                  setTouched((prev) => ({ ...prev, content: true }))
                );
              }}
              onChange={(_, editor) => setMailContent(editor.getData())}
            />
          </Form.Item>

          <Form.Item>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
                marginTop: 24,
              }}
            >
              <Button onClick={() => setIsModalOpen(false)}>Hủy</Button>
              <Button
                type="primary"
                loading={isLoading}
                // disabled={
                //   (!receiverEmail && !selectedUserId) ||
                //   (receiverEmail && !emailRegex.test(receiverEmail)) ||
                //   !mailSubject.trim() ||
                //   !stripHtml(mailContent).trim()
                // }
                onClick={handleSendEmail}
              >
                Gửi mail
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default DoctorWorkSchedule;
