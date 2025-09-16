import {
  Layout,
  Card,
  Statistic,
  Row,
  Col,
  Spin,
  Avatar,
  Input,
  Calendar,
  Tag,
  Button,
  Tabs,
  DatePicker,
  Typography,
} from "antd";
import {
  UserOutlined,
  BellOutlined,
  MessageOutlined,
  PhoneOutlined,
  VideoCameraOutlined,
  EllipsisOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { fetchMedicalExaminationsByDoctor } from "../../../services/medicationRecord.api";
import "./DashboardOverview.css";
const { RangePicker } = DatePicker;
const { Header, Content } = Layout;
const COLORS = ["#1890ff", "#ffc53d", "#73d13d"];

const cardBaseStyle = {
  borderRadius: 12,
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  transition: "all 0.3s ease",
  background: "#fff",
};
const cardHoverStyle = {
  transform: "translateY(-2px)",
  boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
};

const DashboardOverview = () => {
  const user = useSelector((state) => state.account.user);
  const [loading, setLoading] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [summaryData, setSummaryData] = useState([]);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [nextPatient, setNextPatient] = useState(null);
  const { Text } = Typography;
  // Revenue states
  const [revenueFilter, setRevenueFilter] = useState("day"); // day | month | year | custom
  const [customRange, setCustomRange] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  // Appointment type stats
  const [appointmentTypeStats, setAppointmentTypeStats] = useState({
    online: 0,
    offline: 0,
  });

  // Selected date for upcoming appointments
  const [selectedDate, setSelectedDate] = useState(dayjs());

  const changeDate = (direction) => {
    setSelectedDate((prev) =>
      direction === "prev" ? prev.subtract(1, "day") : prev.add(1, "day")
    );
  };

  const calculateRevenue = (data, filter) => {
    const now = dayjs();
    let filtered = data;
    if (filter === "day") {
      filtered = data.filter((a) => dayjs(a.scheduledDate).isSame(now, "day"));
    } else if (filter === "month") {
      filtered = data.filter((a) =>
        dayjs(a.scheduledDate).isSame(now, "month")
      );
    } else if (filter === "year") {
      filtered = data.filter((a) => dayjs(a.scheduledDate).isSame(now, "year"));
    } else if (filter === "custom" && customRange.length === 2) {
      filtered = data.filter((a) =>
        dayjs(a.scheduledDate).isBetween(
          customRange[0],
          customRange[1],
          "day",
          "[]"
        )
      );
    }
    return filtered.reduce((sum, a) => sum + (a.price || 0), 0);
  };

  const fetchData = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const res = await fetchMedicalExaminationsByDoctor(user._id);
      if (res?.data) {
        const data = res.data.filter((item) => item.doctorId?._id === user._id);
        setAppointments(data);

        // Patients summary
        const patientMap = {};
        data.forEach((appt) => {
          const pid = appt.patientProfileId?._id;
          if (!pid) return;
          if (
            !patientMap[pid] ||
            dayjs(appt.createdAt).isBefore(patientMap[pid])
          ) {
            patientMap[pid] = appt.createdAt;
          }
        });

        const now = dayjs();
        const newPatients = Object.values(patientMap).filter((date) =>
          dayjs(date).isSame(now, "month")
        ).length;
        const totalPatients = Object.keys(patientMap).length;
        const oldPatients = totalPatients - newPatients;

        setSummaryData([
          { name: "Bệnh nhân mới", value: newPatients },
          { name: "Bệnh nhân cũ", value: oldPatients },
          { name: "Tổng số bệnh nhân", value: totalPatients },
        ]);

        // Today appointments
        const today = dayjs();
        const todayList = data.filter((a) =>
          dayjs(a.scheduledDate).isSame(today, "day")
        );
        setTodayAppointments(todayList);

        // Next patient
        const nowTime = dayjs();
        const upcoming = data
          .filter(
            (a) =>
              a.status === "pending" &&
              (dayjs(a.scheduledDate).isAfter(nowTime, "day") ||
                (dayjs(a.scheduledDate).isSame(nowTime, "day") &&
                  a.scheduledTimeSlot &&
                  dayjs(
                    `${a.scheduledDate} ${a.scheduledTimeSlot.split("-")[0]}`
                  ).isAfter(nowTime)))
          )
          .sort((a, b) => dayjs(a.scheduledDate) - dayjs(b.scheduledDate))[0];

        setNextPatient(upcoming || null);
        console.log("Next patient:", upcoming);

        // Tính số lượng online / offline
        const onlineCount = data.filter(
          (a) => a.consultationType === "online"
        ).length;
        const offlineCount = data.filter(
          (a) => a.consultationType === "offline"
        ).length;

        setAppointmentTypeStats({
          online: onlineCount,
          offline: offlineCount,
        });
        // Revenue
        // 1. Tính tổng revenue theo filter
        const total = calculateRevenue(data, revenueFilter);
        setTotalRevenue(total);

        // 2. Tạo dữ liệu cho LineChart
        let groupedData = {};

        data.forEach((a) => {
          const dateObj = dayjs(a.scheduledDate);

          // Key theo filter
          let key =
            revenueFilter === "day"
              ? dateObj.format("HH:mm") // từng giờ trong ngày
              : revenueFilter === "month"
              ? dateObj.format("DD/MM") // từng ngày trong tháng
              : revenueFilter === "year"
              ? dateObj.format("MM/YYYY") // từng tháng trong năm
              : dateObj.format("DD/MM"); // custom -> mặc định ngày

          if (
            revenueFilter === "custom" &&
            customRange.length === 2 &&
            !dateObj.isBetween(customRange[0], customRange[1], "day", "[]")
          ) {
            return; // skip nếu ngoài khoảng custom
          }

          groupedData[key] = (groupedData[key] || 0) + (a.price || 0);
        });

        // Chuyển thành array cho chart
        const chartData = Object.keys(groupedData).map((key) => ({
          date: key,
          doanhthu: groupedData[key],
        }));

        // Sắp xếp theo thời gian
        const sortedChartData = chartData.sort(
          (a, b) =>
            dayjs(a.date, ["HH:mm", "DD/MM", "MM/YYYY"]).unix() -
            dayjs(b.date, ["HH:mm", "DD/MM", "MM/YYYY"]).unix()
        );

        setRevenueData(sortedChartData);
      }
    } catch {
      console.error("Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  const appointmentTypeChart = [
    { name: "Trực tuyến", value: appointmentTypeStats.online },
    { name: "Trực tiếp", value: appointmentTypeStats.offline },
  ];
  useEffect(() => {
    fetchData();
  }, [user, revenueFilter, customRange]);

  // Lọc upcoming theo ngày chọn
  const filteredUpcoming = appointments.filter(
    (a) =>
      a.status === "pending" &&
      dayjs(a.scheduledDate).isSame(selectedDate, "day")
  );

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fb" }}>
      {/* Header */}
      {/* <Header
        style={{
          background: "#fff",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid #f0f0f0",
          boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
        }}
      >
        <Input.Search placeholder="Search..." style={{ width: "500px" }} />
        <div style={{ display: "flex", gap: 16 }}>
          <BellOutlined style={{ fontSize: 20 }} />
          <MessageOutlined style={{ fontSize: 20 }} />
        </div>
      </Header> */}

      <Content style={{ padding: 24 }}>
        <Spin spinning={loading}>
          {/* Top 3 cards */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            {[
              {
                title: "Tổng số bệnh nhân",
                value:
                  summaryData.find((s) => s.name === "Tổng số bệnh nhân")
                    ?.value || 0,
                color: "#1890ff",
              },
              {
                title: "Bệnh nhân hôm nay",
                value: todayAppointments.length,
                color: "#faad14",
              },
              {
                title: "Lịch khám hôm nay",
                value: todayAppointments.length,
                color: "#52c41a",
              },
            ].map((item, idx) => (
              <Col xs={24} md={8} key={idx}>
                <Card
                  style={{
                    ...cardBaseStyle,
                    borderLeft: `5px solid ${item.color}`,
                  }}
                  hoverable
                  bodyStyle={{ padding: 20 }}
                >
                  <Statistic
                    title={item.title}
                    value={item.value}
                    valueStyle={{ color: item.color }}
                  />
                </Card>
              </Col>
            ))}
          </Row>

          {/* Revenue card riêng */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24}>
              <Card style={cardBaseStyle} hoverable>
                <Tabs
                  activeKey={revenueFilter}
                  onChange={(key) => setRevenueFilter(key)}
                  items={[
                    { key: "day", label: "Ngày" },
                    { key: "month", label: "Tháng" },
                    { key: "year", label: "Năm" },
                    { key: "custom", label: "Tùy chỉnh" },
                  ]}
                />
                {revenueFilter === "custom" && (
                  <RangePicker
                    onChange={(values) => setCustomRange(values)}
                    style={{ marginBottom: 12 }}
                  />
                )}
                <Statistic
                  title="DOANH THU"
                  prefix="VND"
                  value={totalRevenue}
                  precision={2}
                  style={{ marginBottom: 24 }}
                />
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="doanhthu"
                      stroke="#1890ff"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          {/* Patients Summary + Today + Upcoming */}
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Card title="Tổng quan bệnh nhân" style={cardBaseStyle} hoverable>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={summaryData}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {summaryData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>

            {/* Appointment type stats */}
            <Col xs={24} md={8}>
              <Card title="Hình thức khám bệnh" style={cardBaseStyle} hoverable>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={appointmentTypeChart}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      <Cell fill="#1890ff" />
                      <Cell fill="#ffc53d" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div
                  style={{ display: "flex", justifyContent: "space-around" }}
                >
                  <Statistic
                    title="Trực tuyến"
                    value={appointmentTypeStats.online}
                  />
                  <Statistic
                    title="Trực tiếp"
                    value={appointmentTypeStats.offline}
                  />
                </div>
              </Card>
            </Col>

            {/* Upcoming Appointments */}
            <Col xs={24} md={8}>
              <Card title="Lịch hẹn sắp tới" style={cardBaseStyle} hoverable>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 12,
                  }}
                >
                  <Button
                    type="text"
                    style={{
                      width: 30,
                      height: 30,
                      padding: 0,
                      fontSize: 14,
                      lineHeight: "30px",
                    }}
                    onClick={() => changeDate("prev")}
                  >
                    ‹
                  </Button>

                  <div style={{ textAlign: "center", flex: 1 }}>
                    <strong>
                      {selectedDate
                        .locale("vi")
                        .format("dddd DD/MM/YYYY")
                        .replace(/^\p{L}/u, (c) => c.toUpperCase())}
                    </strong>
                  </div>

                  <Button
                    type="text"
                    style={{
                      width: 30,
                      height: 30,
                      padding: 0,
                      fontSize: 14,
                      lineHeight: "30px",
                    }}
                    onClick={() => changeDate("next")}
                  >
                    ›
                  </Button>
                </div>

                {filteredUpcoming.length > 0 ? (
                  filteredUpcoming.map((appt, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "8px 0",
                        borderBottom: "1px solid #f0f0f0",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <Avatar
                          src={appt.patientProfileId?.avatar}
                          icon={<UserOutlined />}
                        />
                        <div>
                          <strong>{appt.patientProfileId?.fullName}</strong>
                          <p style={{ margin: 0, color: "#888" }}>
                            {/* {appt.reasonForVisit || "Checkup"} */}
                          </p>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <span>
                          {appt.scheduledTimeSlot ||
                            dayjs(appt.scheduledDate).format("HH:mm")}
                        </span>

                        <Button
                          type="text"
                          shape="circle"
                          icon={
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                width: "100%",
                                height: "100%",
                              }}
                            >
                              <PhoneOutlined
                                style={{ color: "#52c41a", fontSize: 16 }}
                              />
                            </div>
                          }
                        />

                        <Button
                          type="text"
                          shape="circle"
                          icon={
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                width: "100%",
                                height: "100%",
                              }}
                            >
                              <MessageOutlined
                                style={{ color: "#1890ff", fontSize: 16 }}
                              />
                            </div>
                          }
                        />

                        <Button
                          type="text"
                          shape="circle"
                          icon={
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                width: "100%",
                                height: "100%",
                              }}
                            >
                              <VideoCameraOutlined
                                style={{ color: "#faad14", fontSize: 16 }}
                              />
                            </div>
                          }
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p>Không có lịch hẹn nào</p>
                )}
              </Card>
            </Col>
          </Row>

          {/* Appointment type + Next patient + Calendar */}
          <Row gutter={16} style={{ marginTop: 24 }}>
            {/* Patients Today */}
            <Col xs={24} md={8}>
              <Card
                style={cardBaseStyle}
                hoverable
                title={
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span>Danh sách bệnh nhân hôm nay</span>
                    <a style={{ fontSize: 12, color: "#1890ff" }}>
                      Tất cả {"->"}
                    </a>
                  </div>
                }
              >
                {todayAppointments.length > 0 ? (
                  todayAppointments.map((appt, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "8px 0",
                        borderBottom: "1px solid #f0f0f0",
                      }}
                    >
                      <span style={{ width: 70, fontWeight: 500 }}>
                        {appt.scheduledTimeSlot ||
                          dayjs(appt.scheduledDate).format("HH:mm")}
                      </span>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          flex: 1,
                        }}
                      >
                        <Avatar
                          src={appt.patientProfileId?.avatar}
                          icon={<UserOutlined />}
                        />
                        <div>
                          <strong>{appt.patientProfileId?.fullName}</strong>
                          <p style={{ margin: 0, color: "#888" }}>
                            Lý do khám: {appt.reasonForVisit || "Checkup"}
                          </p>
                        </div>
                      </div>
                      <Button type="text" icon={<EllipsisOutlined />} />
                    </div>
                  ))
                ) : (
                  <p>Không có bệnh nhân</p>
                )}
              </Card>
            </Col>
            {/* Next patient */}
            {nextPatient && (
              <Col xs={24} md={8}>
                <Card
                  title="Thông tin bệnh nhân tiếp theo"
                  style={cardBaseStyle}
                  hoverable
                >
                  <div
                    style={{ display: "flex", gap: 15, alignItems: "center" }}
                  >
                    <Avatar size={64} icon={<UserOutlined />} />
                    <div>
                      <h4 style={{ marginBottom: 0 }}>
                        {nextPatient.patientProfileId?.fullName}
                      </h4>
                    </div>
                  </div>
                  <p style={{ margin: "8px 0" }}>
                    Ngày sinh:{" "}
                    {nextPatient.patientProfileId?.dateOfBirth
                      ? dayjs(nextPatient.patientProfileId.dateOfBirth).format(
                          "DD MMM YYYY"
                        )
                      : "--"}
                  </p>
                  <p style={{ margin: "8px 0" }}>
                    Giới tính:{" "}
                    {nextPatient.patientProfileId?.gender ? "Nam" : "Nữ"}
                  </p>
                  <p style={{ margin: "8px 0" }}>
                    Cân nặng: {nextPatient.vitalSigns?.weight || "--"} kg
                  </p>
                  <p style={{ margin: "8px 0" }}>
                    Chiều cao: {nextPatient.vitalSigns?.height || "--"} cm
                  </p>
                  <p style={{ margin: "8px 0" }}>
                    Lý do khám: {nextPatient.reasonForVisit || "Checkup"}
                  </p>

                  {/* <Tag color="orange">Hen suyễn</Tag>{" "}
                  <Tag color="blue">Tăng huyết áp</Tag> */}
                  <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                    <Button
                      size="small"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 4,
                        height: 32,
                      }}
                    >
                      <EyeOutlined style={{ fontSize: 14 }} />
                      Chi tiết
                    </Button>
                    <Button
                      size="small"
                      type="primary"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 4,
                        height: 32,
                      }}
                    >
                      <MessageOutlined style={{ fontSize: 14 }} />
                      Nhắn tin
                    </Button>
                  </div>
                </Card>
              </Col>
            )}

            {/* Calendar */}
            <Col xs={24} md={8}>
              <Card title="Lịch" style={cardBaseStyle} hoverable>
                <Calendar fullscreen={false} />
              </Card>
            </Col>
          </Row>
        </Spin>
      </Content>
    </Layout>
  );
};

export default DashboardOverview;
