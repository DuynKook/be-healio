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
import { UserOutlined } from "@ant-design/icons";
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
import { fetchAllPhieuChanDoan } from "../../../services/imagingDiagnosticForm.api";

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
  const [diagnosticForms, setDiagnosticForms] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [dateFilter, setDateFilter] = useState("day");
  const [customRange, setCustomRange] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resForms, resUsers] = await Promise.all([
        fetchAllPhieuChanDoan(),
        fetchListUser(),
      ]);

      const mappedForms =
        resForms?.data?.map((f) => ({
          ...f,
          patientName: f.medicalExamination?.patientProfileId?.fullName || "N/A",
          formName: f.imagingItems
            ?.map((i) => i.imagingCategoryId?.name)
            .join(", "),
          patientProfile: f.medicalExamination?.patientProfileId,
          danhSachChanDoan: f.imagingItems?.map((item) => ({
            tenChanDoan: item.imagingCategoryId?.name,
            price: item.imagingCategoryId?.price,
          })),
          price: f.imagingItems?.reduce(
            (sum, i) => sum + (i.imagingCategoryId?.price || 0),
            0
          ),
        })) || [];
      setDiagnosticForms(mappedForms);

      const techList =
        resUsers?.data?.filter(
          (u) =>
            u &&
            u.roleId?.roleName?.toLowerCase() === "kythuatvienchandoanhinhanh"
        ) || [];

      setStaff(techList);
      setTechnicians(techList);

      const filteredForms = mappedForms.filter((f) => {
        const date = dayjs(f.createdAt);
        if (dateFilter === "day") return date.isSame(dayjs(), "day");
        if (dateFilter === "month") return date.isSame(dayjs(), "month");
        if (dateFilter === "year") return date.isSame(dayjs(), "year");
        if (dateFilter === "custom" && customRange.length === 2)
          return date.isBetween(customRange[0], customRange[1], "day", "[]");
        return true;
      });

      setTotalRevenue(
        filteredForms.reduce((sum, f) => sum + (f.price || 0), 0)
      );

      const grouped = {};
      filteredForms.forEach((f) => {
        const dateKey =
          dateFilter === "day"
            ? dayjs(f.createdAt).format("HH:mm")
            : dateFilter === "month"
            ? dayjs(f.createdAt).format("DD/MM")
            : dateFilter === "year"
            ? dayjs(f.createdAt).format("MM/YYYY")
            : dayjs(f.createdAt).format("DD/MM");
        grouped[dateKey] = (grouped[dateKey] || 0) + (f.price || 0);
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

  const todayForms = diagnosticForms.filter((f) =>
    dayjs(f.createdAt).isSame(dayjs(), "day")
  );
  const totalPatientsToday = [
    ...new Set(todayForms.map((f) => f.patientProfile?._id)),
  ].length;
  const pendingForms = diagnosticForms.filter(
    (f) => f.status === "pending" || f.status === "in_progress"
  );
  const completedForms = diagnosticForms.filter((f) => f.status === "completed");

  const formColumns = [
    {
      title: "Bệnh nhân",
      dataIndex: "patientName",
      key: "patientName",
    },
    {
      title: "Tên chẩn đoán",
      dataIndex: "formName",
      key: "formName",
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
      dataIndex: "updatedAt",
      key: "updatedAt",
      render: (d) => (d ? dayjs(d).format("DD/MM/YYYY") : "-"),
    }
  ];

  const pendingDiagnosticForms = diagnosticForms.filter(
    (f) => f.status === "pending" || f.status === "in_progress"
  );

  const pendingFormColumns = [
    {
      title: "Bệnh nhân",
      dataIndex: "patientName",
      key: "patientName",
    },
    { title: "Tên chẩn đoán", dataIndex: "formName", key: "formName" },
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
      render: (date) => dayjs(date).format("DD/MM/YYYY HH:mm"),
    },
  ];

  const techColumns = [
    { title: "Tên", dataIndex: "fullName", key: "fullName" },
    { title: "Chuyên môn", dataIndex: "specialty", key: "specialty" },
    // {
    //   title: "Số phiếu đang xử lý",
    //   key: "pendingCount",
    //   render: (_, record) =>
    //     labTests.filter(
    //       (t) => t.assignedTechnicianId === record._id && t.trangThai !== "hoan_thanh"
    //     ).length,
    // },
    { title: "Trạng thái", dataIndex: "status", key: "status",
      render: (status) => <Tag color={status === "active" ? "green" : "red"}>{status}</Tag>
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fb" }}>
      <Content style={{ padding: 24 }}>
        <Spin spinning={loading}>
          <Row gutter={16} style={{ marginBottom: 24 }}>
            {[
              {
                title: "Tổng số phiếu chẩn đoán hôm nay",
                value: todayForms.length,
                color: "#1890ff",
              },
              {
                title: "Tổng số bệnh nhân chẩn đoán",
                value: totalPatientsToday,
                color: "#faad14",
              },
              {
                title: "Tổng nhân sự phòng chẩn đoán",
                value: staff.length,
                color: "#52c41a",
              },
              {
                title: "Doanh thu hôm nay",
                value: totalRevenue,
                color: "#722ed1",
              },
              {
                title: "Số phiếu chẩn đoán đang chờ xử lý",
                value: pendingForms.length,
                color: "#fa541c",
              },
              {
                title: "Số phiếu chẩn đoán đã hoàn thành",
                value: completedForms.length,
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
              <Card title="Phiếu chẩn đoán hôm nay" hoverable>
                <Table
                  dataSource={todayForms}
                  columns={formColumns}
                  rowKey={(r) => r._id}
                  pagination={{ pageSize: 5 }}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24}>
              <Card title="Phiếu chẩn đoán chưa xử lý" hoverable>
                <Table
                  dataSource={pendingForms}
                  columns={pendingFormColumns}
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
