import React, { useEffect, useState } from "react";
import {
  Layout,
  Card,
  Statistic,
  Row,
  Col,
  Spin,
  Avatar,
  Tag,
  Table,
  Tabs,
  DatePicker,
} from "antd";
import { 
  UserOutlined,
} from "@ant-design/icons";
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
import dayjs from "dayjs";
import { fetchListUser } from "../../../services/user.api";
import { fetchAllPhieuXetNghiem } from "../../../services/laboratoryTestRecord.api";

const { Content } = Layout;
const { RangePicker } = DatePicker;

const STATUS_MAP = {
  pending: "Chờ xử lý",
  in_progress: "Đang xử lý",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};

const COLOR_MAP = {
  pending: "orange",
  in_progress: "blue",
  completed: "green",
  cancelled: "red",
};

const PAYMENT_STATUS_MAP = {
  pending: "Chưa thanh toán",
  partial: "Thanh toán một phần",
  paid: "Đã thanh toán",
  refunded: "Đã hoàn tiền",
  cancelled: "Đã hủy",
};

const PAYMENT_COLOR_MAP = {
  pending: "orange",
  partial: "blue",
  paid: "green",
  refunded: "purple",
  cancelled: "red",
};

const DashboardLab = () => {
  const [loading, setLoading] = useState(false);
  const [staff, setStaff] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [dateFilter, setDateFilter] = useState("day");
  const [customRange, setCustomRange] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resTests, resUsers] = await Promise.all([
        fetchAllPhieuXetNghiem(),
        fetchListUser(),
      ]);

    // Mapping phiếu xét nghiệm
    const mappedTests =
      resTests?.data?.map((t) => ({
        ...t,
        patientName: t.medicalExamination?.patientProfileId?.fullName || "N/A",
        testName: t.testItems
          ?.map((i) => i.laboratoryTestCategoryId?.name)
          .join(", "),
        patientProfile: t.medicalExamination?.patientProfileId,
        danhSachXetNghiem: t.testItems?.map((item) => ({
          tenXetNghiem: item.laboratoryTestCategoryId?.name,
          price: item.laboratoryTestCategoryId?.price,
        })),
        price: t.testItems?.reduce(
          (sum, i) => sum + (i.laboratoryTestCategoryId?.price || 0),
          0
        ),
      })) || [];
      setLabTests(mappedTests);

      // Nhân sự phòng xét nghiệm
      const techList =
        resUsers?.data?.filter(
          (u) =>
            u && u.roleId?.roleName?.toLowerCase() === "kythuatvienxetnghiem"
        ) || [];

      setStaff(techList);
      setTechnicians(techList);

      // Filter theo ngày
      const filteredTests = mappedTests.filter((t) => {
        const date = dayjs(t.createdAt);
        if (dateFilter === "day") return date.isSame(dayjs(), "day");
        if (dateFilter === "month") return date.isSame(dayjs(), "month");
        if (dateFilter === "year") return date.isSame(dayjs(), "year");
        if (dateFilter === "custom" && customRange.length === 2)
          return date.isBetween(customRange[0], customRange[1], "day", "[]");
        return true;
      });

      setTotalRevenue(
        filteredTests.reduce((sum, t) => sum + (t.price || 0), 0)
      );

      // Biểu đồ doanh thu
      const grouped = {};
      filteredTests.forEach((t) => {
        const dateKey =
          dateFilter === "day"
            ? dayjs(t.createdAt).format("HH:mm")
            : dateFilter === "month"
            ? dayjs(t.createdAt).format("DD/MM")
            : dateFilter === "year"
            ? dayjs(t.createdAt).format("MM/YYYY")
            : dayjs(t.createdAt).format("DD/MM");
        grouped[dateKey] = (grouped[dateKey] || 0) + (t.price || 0);
      });

      setRevenueData(
        Object.keys(grouped)
          .map((key) => ({ date: key, revenue: grouped[key] }))
          .sort(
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
  }, [dateFilter, customRange]);

  const todayTests = labTests.filter((t) =>
    dayjs(t.createdAt).isSame(dayjs(), "day")
  );
  const totalPatientsToday = [
    ...new Set(todayTests.map((t) => t.patientProfile?._id)),
  ].length;
  const pendingTests = labTests.filter(
    (t) => t.status === "pending" || t.status === "in_progress"
  );
  const completedTests = labTests.filter((t) => t.status === "completed");

  const testColumns = [
    {
      title: "Bệnh nhân",
      dataIndex: "patientName",
      key: "patientName",
    },
    {
      title: "Tên xét nghiệm",
      dataIndex: "testName",
      key: "testName",
    },
    {
      title: "Trạng thái phiếu",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={COLOR_MAP[status]}>{STATUS_MAP[status]}</Tag>
      ),
    },
    {
      title: "Trạng thái thanh toán",
      dataIndex: "paymentStatus",
      key: "paymentStatus",
      render: (paymentStatus) => (
        <Tag color={PAYMENT_COLOR_MAP[paymentStatus]}>
          {PAYMENT_STATUS_MAP[paymentStatus]}
        </Tag>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (d) => dayjs(d).format("DD/MM/YYYY"),
    },
    {
      title: "Ngày trả kết quả",
      dataIndex: "resultDate",
      key: "resultDate",
      render: (d) => (d ? dayjs(d).format("DD/MM/YYYY") : "-"),
    },
  ];

  const techColumns = [
    { title: "Tên", dataIndex: "fullName", key: "fullName" },
    { title: "Chuyên môn", dataIndex: "specialty", key: "specialty" },
    {
      title: "Số phiếu đang xử lý",
      key: "pendingCount",
      render: (_, record) =>
        labTests.filter(
          (t) =>
            t.assignedTechnicianId === record._id &&
            t.status !== "completed"
        ).length,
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

  // Lọc các phiếu xét nghiệm chưa hoàn thành
  const pendingLabTests = labTests.filter(
    (t) => t.status === "pending" || t.status === "in_progress"
  );

  // Columns giống bảng hiện tại, hoặc bạn có thể tạo riêng nếu muốn
  const pendingTestColumns = [
  {
    title: "Bệnh nhân",
    dataIndex: "patientName",
    key: "patientName",
  },
  {
    title: "Tên xét nghiệm",
    dataIndex: "testName",
    key: "testName",
  },
  {
    title: "Trạng thái phiếu",
    dataIndex: "status",
    key: "status",
    render: (status) => (
      <Tag color={COLOR_MAP[status]}>{STATUS_MAP[status]}</Tag>
    ),
  },
  {
    title: "Trạng thái thanh toán",
    dataIndex: "paymentStatus",
    key: "paymentStatus",
    render: (paymentStatus) => (
      <Tag color={PAYMENT_COLOR_MAP[paymentStatus]}>
        {PAYMENT_STATUS_MAP[paymentStatus]}
      </Tag>
    ),
  },
  {
    title: "Ngày tạo",
    dataIndex: "createdAt",
    key: "createdAt",
    render: (date) => dayjs(date).format("DD/MM/YYYY"),
  },
];


  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fb" }}>
      <Content style={{ padding: 24 }}>
        <Spin spinning={loading}>
          <Row gutter={16} style={{ marginBottom: 24 }}>
            {[
              {
                title: "Tổng số xét nghiệm hôm nay",
                value: todayTests.length,
                color: "#1890ff",
              },
              {
                title: "Tổng số bệnh nhân xét nghiệm",
                value: totalPatientsToday,
                color: "#faad14",
              },
              {
                title: "Tổng nhân sự phòng xét nghiệm",
                value: staff.length,
                color: "#52c41a",
              },
              {
                title: "Doanh thu hôm nay",
                value: totalRevenue,
                color: "#722ed1",
              },
              {
                title: "Số xét nghiệm đang chờ xử lý",
                value: pendingTests.length,
                color: "#fa541c",
              },
              {
                title: "Số xét nghiệm đã hoàn thành",
                value: completedTests.length,
                color: "#13c2c2",
              },
            ].map((item, idx) => (
              <Col xs={24} md={8} lg={4} key={idx}>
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
                <Tabs activeKey={dateFilter} onChange={setDateFilter}>
                  {["day", "month", "year", "custom"].map((k) => (
                    <Tabs.TabPane tab={k.toUpperCase()} key={k} />
                  ))}
                </Tabs>
                {dateFilter === "custom" && (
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

          {/* Table phiếu xét nghiệm */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24}>
              <Card title="Phiếu xét nghiệm hôm nay" hoverable>
                <Table
                  dataSource={todayTests}
                  columns={testColumns}
                  rowKey={(r) => r._id}
                  pagination={{ pageSize: 5 }}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24}>
              <Card title="Phiếu xét nghiệm chưa xử lý" hoverable>
                <Table
                  dataSource={pendingLabTests}
                  columns={pendingTestColumns}
                  rowKey={(record) => record._id}
                  pagination={{ pageSize: 5 }}
                />
              </Card>
            </Col>
          </Row>

          {/* Table kỹ thuật viên */}
          <Row gutter={16}>
            <Col xs={24}>
              <Card title="Danh sách kỹ thuật viên" hoverable>
                <Table
                  dataSource={technicians}
                  columns={techColumns}
                  rowKey={(r) => r._id}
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

export default DashboardLab;
