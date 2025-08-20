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
} from "antd";
import {
  UserOutlined,
  BellOutlined,
  MessageOutlined,
  PhoneOutlined,
  VideoCameraOutlined,
  EllipsisOutlined,
} from "@ant-design/icons";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import { fetchMedicalExaminationsByDoctor } from "services/doctor/doctors.services";

const { Header, Content } = Layout;
const COLORS = ["#1890ff", "#ffc53d", "#73d13d"];

const DashboardOverview = () => {
  const user = useSelector((state) => state.account.user);
  const [loading, setLoading] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [summaryData, setSummaryData] = useState([]);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [nextPatient, setNextPatient] = useState(null);

  const [revenueFilter, setRevenueFilter] = useState("day");
  const [revenue, setRevenue] = useState(0);

  const calculateRevenue = (data, filter) => {
    const now = dayjs();
    let filtered = data;
    if (filter === "day") {
      filtered = data.filter((a) => dayjs(a.scheduledDate).isSame(now, "day"));
    } else if (filter === "month") {
      filtered = data.filter((a) => dayjs(a.scheduledDate).isSame(now, "month"));
    } else if (filter === "year") {
      filtered = data.filter((a) => dayjs(a.scheduledDate).isSame(now, "year"));
    }
    return filtered.reduce((sum, a) => sum + (a.totalAmount || 0), 0);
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
          if (!patientMap[pid] || dayjs(appt.createdAt).isBefore(patientMap[pid])) {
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
          { name: "New Patients", value: newPatients },
          { name: "Old Patients", value: oldPatients },
          { name: "Total Patients", value: totalPatients },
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
                  dayjs(`${a.scheduledDate} ${a.scheduledTimeSlot.split("-")[0]}`).isAfter(nowTime)))
          )
          .sort((a, b) => dayjs(a.scheduledDate) - dayjs(b.scheduledDate))[0];

        setNextPatient(upcoming || null);

        // Revenue
        setRevenue(calculateRevenue(data, revenueFilter));
      }
    } catch {
      console.error("Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, revenueFilter]);

  return (
    <Layout style={{ minHeight: "100vh", background: "#f9f9f9" }}>
      {/* Header */}
      <Header
        style={{
          background: "#fff",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid #f0f0f0",
        }}
      >
        <Input.Search placeholder="Search..." style={{ width: 300 }} allowClear />
        <div style={{ display: "flex", gap: 16 }}>
          <BellOutlined style={{ fontSize: 20 }} />
          <MessageOutlined style={{ fontSize: 20 }} />
        </div>
      </Header>

      <Content style={{ padding: 24 }}>
        <Spin spinning={loading}>
          {/* Top 4 cards */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24} md={6}>
              <Card>
                <Statistic title="Total Patients" value={appointments.length} />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card>
                <Statistic
                  title="Today Patients"
                  value={todayAppointments.length}
                  suffix={dayjs().format("DD MMM YYYY")}
                />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card>
                <Statistic
                  title="Today Appointments"
                  value={todayAppointments.length}
                  suffix={dayjs().format("DD MMM YYYY")}
                />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card
                title={
                  <Tabs
                    activeKey={revenueFilter}
                    onChange={(key) => setRevenueFilter(key)}
                    items={[
                      { key: "day", label: "Day" },
                      { key: "month", label: "Month" },
                      { key: "year", label: "Year" },
                    ]}
                  />
                }
              >
                <Statistic
                  title="Revenue"
                  prefix="$"
                  value={revenue}
                  precision={2}
                />
              </Card>
            </Col>
          </Row>

          {/* Patients Summary + Today + Upcoming */}
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Card title="Patients Summary">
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
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>

            {/* Patients Today */}
            <Col xs={24} md={8}>
              <Card
                title={
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span>Your Patients Today</span>
                    <a style={{ fontSize: 12, color: "#1890ff" }}>All patients</a>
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
                        {appt.scheduledTimeSlot || dayjs(appt.scheduledDate).format("HH:mm")}
                      </span>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
                        <Avatar src={appt.patientProfileId?.avatar} icon={<UserOutlined />} />
                        <div>
                          <strong>{appt.patientProfileId?.fullName}</strong>
                          <p style={{ margin: 0, color: "#888" }}>
                            Diagnosis: {appt.reasonForVisit || "Checkup"}
                          </p>
                        </div>
                      </div>
                      <Button type="text" icon={<EllipsisOutlined />} />
                    </div>
                  ))
                ) : (
                  <p>No patients today</p>
                )}
              </Card>
            </Col>

            {/* Upcoming Appointments */}
            <Col xs={24} md={8}>
              <Card title="Upcoming Appointments">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 12,
                  }}
                >
                  <Button size="small">&lt;</Button>
                  <div style={{ textAlign: "center" }}>
                    <strong>{dayjs().format("dddd, MMMM DD YYYY")}</strong>
                  </div>
                  <Button size="small">&gt;</Button>
                </div>

                {appointments
                  .filter(
                    (a) =>
                      a.status === "pending" && dayjs(a.scheduledDate).isAfter(dayjs(), "day")
                  )
                  .slice(0, 5)
                  .map((appt, idx) => (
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
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Avatar src={appt.patientProfileId?.avatar} icon={<UserOutlined />} />
                        <div>
                          <strong>{appt.patientProfileId?.fullName}</strong>
                          <p style={{ margin: 0, color: "#888" }}>
                            {appt.reasonForVisit || "Checkup"}
                          </p>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <span>
                          {appt.scheduledTimeSlot || dayjs(appt.scheduledDate).format("HH:mm")}
                        </span>
                        <Button
                          type="text"
                          shape="circle"
                          icon={<PhoneOutlined style={{ color: "#52c41a" }} />}
                        />
                        <Button
                          type="text"
                          shape="circle"
                          icon={<MessageOutlined style={{ color: "#1890ff" }} />}
                        />
                        <Button
                          type="text"
                          shape="circle"
                          icon={<VideoCameraOutlined style={{ color: "#faad14" }} />}
                        />
                      </div>
                    </div>
                  ))}
              </Card>
            </Col>
          </Row>

          {/* Next patient + Review + Calendar */}
          <Row gutter={16} style={{ marginTop: 24 }}>
            {nextPatient && (
              <Col xs={24} md={8}>
                <Card title="Next Patient Details">
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <Avatar size={64} icon={<UserOutlined />} />
                    <div>
                      <h4>{nextPatient.patientProfileId?.fullName}</h4>
                      <p style={{ color: "#888" }}>
                        {nextPatient.reasonForVisit || "Checkup"}
                      </p>
                    </div>
                  </div>
                  <p>
                    D.O.B:{" "}
                    {nextPatient.patientProfileId?.dateOfBirth
                      ? dayjs(nextPatient.patientProfileId.dateOfBirth).format("DD MMM YYYY")
                      : "--"}
                  </p>
                  <p>
                    Sex: {nextPatient.patientProfileId?.gender ? "Male" : "Female"}
                  </p>
                  <p>Weight: {nextPatient.patientProfileId?.weight || "--"} kg</p>
                  <p>Height: {nextPatient.patientProfileId?.height || "--"} cm</p>
                  <Tag color="orange">Asthma</Tag> <Tag color="blue">Hypertension</Tag>
                  <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                    <Button size="small">Document</Button>
                    <Button size="small" type="primary">
                      Chat
                    </Button>
                  </div>
                </Card>
              </Col>
            )}

            <Col xs={24} md={8}>
              <Card title="Patients Review">
                <p>Excellent</p>
                <div style={{ background: "#e6f7ff", height: 8, marginBottom: 8 }} />
                <p>Great</p>
                <div style={{ background: "#bae7ff", height: 8, marginBottom: 8 }} />
                <p>Good</p>
                <div style={{ background: "#91d5ff", height: 8, marginBottom: 8 }} />
                <p>Average</p>
                <div style={{ background: "#69c0ff", height: 8 }} />
              </Card>
            </Col>

            <Col xs={24} md={8}>
              <Card title="Calendar">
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
