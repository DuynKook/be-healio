import {
  Layout,
  Card,
  Statistic,
  Row,
  Col,
  Spin,
  Avatar,
  Calendar,
  Tabs,
  DatePicker,
  Table,
  Tag,
} from "antd";
import { UserOutlined, EllipsisOutlined } from "@ant-design/icons";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { fetchListUser } from "../../../services/user.api";
import { fetchAllPatientProfiles } from "../../../services/patientProfile.api";
import { fetchAllLichHen } from "../../../services/medicationRecord.api";

const { Content } = Layout;
const { RangePicker } = DatePicker;

const DashboardAdmin = () => {
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState([]);
  const [users, setUsers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [revenueFilter, setRevenueFilter] = useState("day");
  const [customRange, setCustomRange] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resPatients, resUsers, resAppointments] = await Promise.all([
        fetchAllPatientProfiles(),
        fetchListUser(), // user cần populate roleId
        fetchAllLichHen(),
      ]);

      if (resPatients?.data) setPatients(resPatients.data);
      const staffList =
        resUsers?.data?.filter(
          (u) => u && u.roleId?.roleName?.toLowerCase() !== "khachhang"
        ) || [];

      setUsers(staffList);

      // Filter bác sĩ
      const doctorsList =
        resUsers?.data?.filter(
          (u) => u && u.roleId?.roleName?.toLowerCase() === "bacsi"
        ) || [];
      setDoctors(doctorsList);

      // Map lịch hẹn
      const mappedAppointments =
        resAppointments?.data?.map((a) => ({
          ...a,
          patientProfileId: a.benhNhanId || a.patientProfileId,
        })) || [];
      setAppointments(mappedAppointments);

      // Tính doanh thu
      const filteredAppointments = mappedAppointments.filter((a) => {
        const date = dayjs(a.scheduledDate);
        if (revenueFilter === "day") return date.isSame(dayjs(), "day");
        if (revenueFilter === "month") return date.isSame(dayjs(), "month");
        if (revenueFilter === "year") return date.isSame(dayjs(), "year");
        if (revenueFilter === "custom" && customRange.length === 2)
          return date.isBetween(customRange[0], customRange[1], "day", "[]");
        return true;
      });

      setTotalRevenue(
        filteredAppointments.reduce((sum, a) => sum + (a.price || 0), 0)
      );

      // Revenue chart
      const grouped = {};
      filteredAppointments.forEach((a) => {
        const dateKey =
          revenueFilter === "day"
            ? dayjs(a.scheduledDate).format("HH:mm")
            : revenueFilter === "month"
            ? dayjs(a.scheduledDate).format("DD/MM")
            : revenueFilter === "year"
            ? dayjs(a.scheduledDate).format("MM/YYYY")
            : dayjs(a.scheduledDate).format("DD/MM");
        grouped[dateKey] = (grouped[dateKey] || 0) + (a.price || 0);
      });
      const chartData = Object.keys(grouped).map((key) => ({
        date: key,
        revenue: grouped[key],
      }));
      setRevenueData(
        chartData.sort(
          (a, b) =>
            dayjs(a.date, ["HH:mm", "DD/MM", "MM/YYYY"]).unix() -
            dayjs(b.date, ["HH:mm", "DD/MM", "MM/YYYY"]).unix()
        )
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [revenueFilter, customRange]);

  const todayAppointments = appointments.filter((a) =>
    dayjs(a.scheduledDate).isSame(dayjs(), "day")
  );

  // Columns bảng danh sách bác sĩ
  const doctorColumns = [
    {
      title: "Avatar",
      dataIndex: "avatar",
      key: "avatar",
      render: (avatar, record) => (
        <Avatar
          src={
            record?.avatar
              ? `${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${
                  record.avatar
                }`
              : undefined
          }
          icon={<UserOutlined />}
        />
      ),
    },
    {
      title: "Họ tên",
      dataIndex: "fullName",
      key: "fullName",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
{
  title: "Phòng ban",
  dataIndex: "departmentId",
  key: "departmentId",
  render: (department) => {
    if (Array.isArray(department)) {
      return department.map((d) => d?.name).join(", ") || "-";
    }
    if (department && typeof department === "object") {
      return department.name || "-";
    }
    return "-";
  },
},

    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={status === "active" ? "green" : "red"}>{status}</Tag>
      ),
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fb" }}>
      <Content style={{ padding: 24 }}>
        <Spin spinning={loading}>
          {/* Summary cards */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            {[
              {
                title: "Tổng bệnh nhân",
                value: patients.length,
                color: "#1890ff",
              },
              {
                title: "Tổng nhân sự",
                value: users.length,
                color: "#faad14",
              },
              {
                title: "Lịch hẹn hôm nay",
                value: todayAppointments.length,
                color: "#52c41a",
              },
              {
                title: "Doanh thu hôm nay",
                value: totalRevenue,
                color: "#722ed1",
              },
            ].map((item, idx) => (
              <Col xs={24} md={6} key={idx}>
                <Card
                  hoverable
                  style={{
                    borderLeft: `5px solid ${item.color}`,
                    borderRadius: 12,
                  }}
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

          {/* Revenue chart */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24}>
              <Card hoverable>
                <Tabs
                  activeKey={revenueFilter}
                  onChange={(key) => setRevenueFilter(key)}
                >
                  {["day", "month", "year", "custom"].map((k) => (
                    <Tabs.TabPane tab={k.toUpperCase()} key={k} />
                  ))}
                </Tabs>
                {revenueFilter === "custom" && (
                  <RangePicker
                    onChange={(val) => setCustomRange(val)}
                    style={{ marginBottom: 12 }}
                  />
                )}
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#1890ff"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          {/* Lịch hẹn hôm nay & Calendar */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24} md={12}>
              <Card title="Lịch hẹn hôm nay" hoverable>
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
                      <span>
                        {appt.scheduledTimeSlot ||
                          dayjs(appt.scheduledDate).format("HH:mm")}
                      </span>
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
                        <span>{appt.patientProfileId?.fullName}</span>
                      </div>
                      <EllipsisOutlined />
                    </div>
                  ))
                ) : (
                  <p>Không có lịch hẹn hôm nay</p>
                )}
              </Card>
            </Col>

            <Col xs={24} md={12}>
              <Card title="Lịch" hoverable>
                <Calendar fullscreen={false} />
              </Card>
            </Col>
          </Row>

          {/* Danh sách bác sĩ */}
          <Row gutter={16}>
            <Col xs={24}>
              <Card title="Danh sách bác sĩ" hoverable>
                <Table
                  dataSource={doctors}
                  columns={doctorColumns}
                  rowKey={(record) => record._id}
                  pagination={{ pageSize: 5 }}
                />
              </Card>
            </Col>
          </Row>
        </Spin>
      </Content>
    </Layout>
  );
};

export default DashboardAdmin;
