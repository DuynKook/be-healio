import { Card, Col, Row, Statistic, Spin, Table } from "antd";
import {
  BarChartOutlined,
  CalendarOutlined,
  UserOutlined,
  PieChartOutlined,
  DollarCircleOutlined,
} from "@ant-design/icons";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

import { fetchMedicalExaminationsByDoctor } from "services/doctor/doctors.services";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import dayjs from "dayjs";

const COLORS = ["#1890ff", "#13c2c2"];

const DashboardOverview = () => {
  const user = useSelector((state) => state.account.user);
  const [loading, setLoading] = useState(false);

  const [stats, setStats] = useState({
    online: 0,
    offline: 0,
    pending: 0,
    completed: 0,
    cancelled: 0,
    revenue: 0,
  });

  const [monthlyData, setMonthlyData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [lineData, setLineData] = useState([]);
  const [topPatients, setTopPatients] = useState([]);

  /** ---- Thống kê 6 ô nhỏ ---- */
  const getStats = (appointments) => {
    let online = 0,
      offline = 0,
      pending = 0,
      completed = 0,
      cancelled = 0,
      revenue = 0;

    appointments.forEach((item) => {
      const type = item.consultationType || "OFFLINE";
      if (type === "ONLINE") online++;
      else offline++;

      if (item.status === "completed") completed++;
      else if (item.status === "cancelled") cancelled++;
      else if (item.status === "pending") pending++;

      if (item.paymentStatus === "paid") revenue += item.amountPaid || 0;
    });

    return { online, offline, pending, completed, cancelled, revenue };
  };

  /** ---- Bar chart: bệnh nhân theo tháng ---- */
  const getMonthlyPatients = (appointments) => {
    const monthMap = {};
    appointments.forEach((item) => {
      const month = dayjs(item.scheduledDate).format("MMM");
      if (!monthMap[month]) monthMap[month] = 0;
      monthMap[month]++;
    });

    const monthsOrder = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    return Object.keys(monthMap)
      .sort((a, b) => monthsOrder.indexOf(a) - monthsOrder.indexOf(b))
      .map((month) => ({
        name: month,
        patients: monthMap[month],
      }));
  };

  /** ---- Pie chart: tỷ lệ online vs offline ---- */
  const getAppointmentTypeData = (appointments) => {
    const online = appointments.filter(
      (a) => (a.consultationType || "OFFLINE") === "ONLINE"
    ).length;
    const offline = appointments.length - online;

    return [
      { name: "Trực tuyến", value: online },
      { name: "Trực tiếp", value: offline },
    ];
  };

  /** ---- Line chart: Completed vs Cancelled theo tháng ---- */
  const getStatusTrend = (appointments) => {
    const monthMap = {};
    appointments.forEach((item) => {
      const month = dayjs(item.scheduledDate).format("MMM");
      if (!monthMap[month]) {
        monthMap[month] = { month, completed: 0, cancelled: 0 };
      }
      if (item.status === "completed") monthMap[month].completed++;
      if (item.status === "cancelled") monthMap[month].cancelled++;
    });

    const monthsOrder = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    return Object.values(monthMap).sort(
      (a, b) => monthsOrder.indexOf(a.month) - monthsOrder.indexOf(b.month)
    );
  };

  /** ---- Top 5 bệnh nhân tái khám ---- */
  const getTopPatients = (appointments, doctorId) => {
    const map = {};
    appointments
      .filter((item) => item.doctorId?._id === doctorId)
      .forEach((item) => {
        const id = item.patientId;
        if (!map[id]) {
          map[id] = {
            name: item.patientProfileId?.fullName || "Không rõ",
            count: 0,
            phone: item.patientProfileId?.phoneNumber || "",
          };
        }
        map[id].count++;
      });

    return Object.values(map)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  };

  /** ---- Fetch data ---- */
  const fetchLichKham = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const res = await fetchMedicalExaminationsByDoctor(user._id);
      if (res?.data) {
        const data = res.data.filter((item) => item.doctorId?._id === user._id);

        setStats(getStats(data));
        setMonthlyData(getMonthlyPatients(data));
        setPieData(getAppointmentTypeData(data));
        setLineData(getStatusTrend(data));
        setTopPatients(getTopPatients(data, user._id));
      }
    } catch {
      console.error("Lỗi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLichKham();
  }, [user]);

  return (
    <Spin spinning={loading}>
      <div className="dashboard-overview">
        {/* 6 statistic cards */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={4}>
            <Card>
              <Statistic
                title="Khám trực tuyến"
                value={stats.online}
                prefix={<CalendarOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Card>
              <Statistic
                title="Khám trực tiếp"
                value={stats.offline}
                prefix={<UserOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Card>
              <Statistic
                title="Chờ khám"
                value={stats.pending}
                prefix={<BarChartOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Card>
              <Statistic
                title="Đã khám"
                value={stats.completed}
                prefix={<BarChartOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Card>
              <Statistic
                title="Đã hủy"
                value={stats.cancelled}
                prefix={<PieChartOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Card>
              <Statistic
                title="Tổng doanh thu"
                value={stats.revenue.toLocaleString("vi-VN")}
                prefix={<DollarCircleOutlined />}
                suffix="₫"
                valueStyle={{ fontSize: 20 }}
              />
            </Card>
          </Col>
        </Row>

        {/* Biểu đồ cột */}
        <Row style={{ marginTop: 32 }} gutter={[16, 16]}>
          <Col span={24}>
            <Card title="Số bệnh nhân theo tháng">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="patients"
                    fill="#1890ff"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>

        {/* Biểu đồ tròn và line chart */}
        <Row style={{ marginTop: 32 }} gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Card title="Tỷ lệ hình thức khám">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {pieData.map((entry, index) => (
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
            <Card title="Xu hướng trạng thái khám (Tháng)">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={lineData}>
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="completed" stroke="#1890ff" />
                  <Line type="monotone" dataKey="cancelled" stroke="#ff4d4f" />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>

        {/* Top 5 bệnh nhân */}
        <Row style={{ marginTop: 32 }}>
          <Col span={24}>
            <Card title="Top 5 bệnh nhân tái khám nhiều nhất">
              <Table
                dataSource={topPatients}
                pagination={false}
                rowKey={(record) => record.name}
                columns={[
                  {
                    title: "Tên bệnh nhân",
                    dataIndex: "name",
                    key: "name",
                  },
                  {
                    title: "Số lần khám",
                    dataIndex: "count",
                    key: "count",
                    align: "center",
                  },
                  {
                    title: "Số điện thoại",
                    dataIndex: "phone",
                    key: "phone",
                  },
                ]}
              />
            </Card>
          </Col>
        </Row>
      </div>
    </Spin>
  );
};

export default DashboardOverview;
