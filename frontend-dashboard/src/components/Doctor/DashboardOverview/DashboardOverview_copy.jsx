import {
  Layout,
  Menu,
  Card,
  Statistic,
  Table,
  Row,
  Col,
  Spin,
  Avatar,
  Input,
  Calendar,
  Tag,
  Button,
} from "antd";
import {
  DashboardOutlined,
  CalendarOutlined,
  DollarCircleOutlined,
  SettingOutlined,
  LogoutOutlined,
  UserOutlined,
  BellOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import {
  fetchMedicalExaminationsByDoctor,
} from "services/doctor/doctors.services";

const { Header, Sider, Content } = Layout;
const COLORS = ["#1890ff", "#ffc53d", "#73d13d"];

const DashboardOverview = () => {
  const user = useSelector((state) => state.account.user);
  const [loading, setLoading] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [summaryData, setSummaryData] = useState([]);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [nextPatient, setNextPatient] = useState(null);

  // Fetch data
  const fetchData = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const res = await fetchMedicalExaminationsByDoctor(user._id);
      if (res?.data) {
        const data = res.data.filter(
          (item) => item.doctorId?._id === user._id
        );
        setAppointments(data);

        // Patients summary
        const totalPatients = data.length;
        const newPatients = data.filter(
          (a) =>
            a.patientProfileId?.createdAt &&
            dayjs(a.patientProfileId.createdAt).isSame(dayjs(), "month")
        ).length;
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

        // Next patient (gần nhất sau thời điểm hiện tại)
        const upcoming = data
          .filter((a) => dayjs(a.scheduledDate).isAfter(today))
          .sort((a, b) => dayjs(a.scheduledDate) - dayjs(b.scheduledDate))[0];
        setNextPatient(upcoming || null);
      }
    } catch {
      console.error("Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* Sidebar */}
      <Sider width={240} style={{ background: "#fff", borderRight: "1px solid #f0f0f0" }}>
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <Avatar size={80} icon={<UserOutlined />} />
          <h3 style={{ marginTop: 10 }}>{user?.fullName || "Doctor"}</h3>
          <p style={{ color: "#888" }}>{user?.speciality || "Specialist"}</p>
        </div>
        <Menu mode="inline" defaultSelectedKeys={["dashboard"]}>
          <Menu.Item key="dashboard" icon={<DashboardOutlined />}>
            Dashboard
          </Menu.Item>
          <Menu.Item key="appointment" icon={<CalendarOutlined />}>
            Appointment
          </Menu.Item>
          <Menu.Item key="payment" icon={<DollarCircleOutlined />}>
            Payment
          </Menu.Item>
          <Menu.Item key="profile" icon={<UserOutlined />}>
            Profile
          </Menu.Item>
          <Menu.Item key="settings" icon={<SettingOutlined />}>
            Settings
          </Menu.Item>
          <Menu.Item key="logout" icon={<LogoutOutlined />}>
            Logout
          </Menu.Item>
        </Menu>
      </Sider>

      {/* Content */}
      <Layout>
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
          <Input.Search
            placeholder="Search..."
            style={{ width: 300 }}
            allowClear
          />
          <div style={{ display: "flex", gap: 16 }}>
            <BellOutlined style={{ fontSize: 20 }} />
            <MessageOutlined style={{ fontSize: 20 }} />
          </div>
        </Header>

        <Content style={{ padding: 24 }}>
          <Spin spinning={loading}>
            {/* Top 3 cards */}
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col xs={24} md={8}>
                <Card>
                  <Statistic title="Total Patient" value={appointments.length} />
                </Card>
              </Col>
              <Col xs={24} md={8}>
                <Card>
                  <Statistic
                    title="Today Patient"
                    value={todayAppointments.length}
                    suffix={dayjs().format("DD MMM YYYY")}
                  />
                </Card>
              </Col>
              <Col xs={24} md={8}>
                <Card>
                  <Statistic
                    title="Today Appointments"
                    value={todayAppointments.length}
                    suffix={dayjs().format("DD MMM YYYY")}
                  />
                </Card>
              </Col>
            </Row>

            {/* Chart + Today appointments */}
            <Row gutter={16}>
              <Col xs={24} md={12}>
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
              <Col xs={24} md={12}>
                <Card title="Today Appointment">
                  <Table
                    dataSource={todayAppointments}
                    pagination={false}
                    rowKey={(r) => r._id}
                    columns={[
                      {
                        title: "Patient",
                        render: (_, r) => (
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <Avatar icon={<UserOutlined />} />
                            {r.patientProfileId?.fullName}
                          </div>
                        ),
                      },
                      { title: "Diagnosis", dataIndex: "reasonForVisit" },
                      {
                        title: "Time",
                        render: (_, r) =>
                          dayjs(r.scheduledDate).format("HH:mm"),
                      },
                    ]}
                  />
                </Card>
              </Col>
            </Row>

            {/* Next patient details */}
            {nextPatient && (
              <Row gutter={16} style={{ marginTop: 24 }}>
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
                    <p>D.O.B: {dayjs(nextPatient.patientProfileId?.dob).format("DD MMM YYYY")}</p>
                    <p>Sex: {nextPatient.patientProfileId?.gender}</p>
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
            )}
          </Spin>
        </Content>
      </Layout>
    </Layout>
  );
};

export default DashboardOverview;
