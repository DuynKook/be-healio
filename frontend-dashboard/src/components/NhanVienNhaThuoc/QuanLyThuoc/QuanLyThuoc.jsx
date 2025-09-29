import { useState, useEffect } from "react";
import {
  fetchListMedications,
  createMedication,
  updateMedication,
  deleteMedication,
} from "services/medication.api";
import { fetchListMedicationCategory } from "services/medicationCategory.api";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  DatePicker,
  Popconfirm,
  Tag,
  Row,
  Col,
} from "antd";
import dayjs from "dayjs";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";

const QuanLyThuoc = () => {
  const [data, setData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filterCategory, setFilterCategory] = useState(null);
  const [filterStatus, setFilterStatus] = useState(null);
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [filterExpiring, setFilterExpiring] = useState(false);
  const [form] = Form.useForm();

  const loadData = async () => {
    const res = await fetchListMedications();
    setData(res.data || []);
  };

  const loadCategories = async () => {
    const res = await fetchListMedicationCategory();
    setCategories(res.data || []);
  };

  useEffect(() => {
    loadData();
    loadCategories();
  }, []);

  const filteredData = data.filter((item) => {
    const text = searchText.toLowerCase();
    return (
      item.name?.toLowerCase().includes(text) ||
      item.ingredient?.toLowerCase().includes(text)
    );
  });

  let finalData = [...filteredData];

  if (filterCategory) {
    finalData = finalData.filter(
      (item) => item.category?._id === filterCategory
    );
  }

  if (filterStatus) {
    finalData = finalData.filter((item) => item.status === filterStatus);
  }

  if (filterLowStock) {
    finalData = finalData.filter(
      (item) => item.stock <= (item.stockAlertQuantity || 0)
    );
  }

  if (filterExpiring) {
    const today = dayjs();
    const sixMonths = 180; // sắp hết hạn ≤ 6 tháng
    finalData = finalData.filter(
      (item) =>
        item.expiryDate &&
        dayjs(item.expiryDate).diff(today, "day") <= sixMonths
    );
  }

  const handleOpenModal = (record = null) => {
    setEditing(record);
    if (record) {
      const initValues = {
        ...record,
        category: record.category?._id || null,
        expiryDate: record.expiryDate ? dayjs(record.expiryDate) : null,
      };
      form.setFieldsValue(initValues);
    } else {
      form.resetFields();
    }
    setOpenModal(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    if (values.category && typeof values.category === "object") {
      values.category = values.category._id;
    }
    if (editing) {
      await updateMedication(editing._id, values);
    } else {
      await createMedication(values);
    }
    loadData();
    setOpenModal(false);
  };

  const handleDelete = async (id) => {
    await deleteMedication(id);
    loadData();
  };

  const columns = [
    { title: "Tên thuốc", dataIndex: "name" },
    {
      title: "Danh mục",
      dataIndex: "category",
      render: (category) => category?.name || "---",
    },
    { title: "Hoạt chất", dataIndex: "ingredient" },
    { title: "Đơn vị", dataIndex: "unit" },
    { title: "Giá nhập", dataIndex: "purchasePrice" },
    { title: "Giá bán", dataIndex: "salePrice" },
    {
      title: "Tồn kho",
      dataIndex: "stock",
      render: (stock, record) =>
        record.stock <= (record.stockAlertQuantity || 0) ? (
          <Tag color="red">{stock}</Tag>
        ) : (
          stock
        ),
    },
    {
      title: "Cảnh báo tồn",
      dataIndex: "stockAlertQuantity",
    },
    {
      title: "Cảnh báo",
      dataIndex: "alert",
      render: (_, record) => {
        const alerts = [];
        const today = dayjs();
        const sixMonths = 180;

        if (record.stock <= (record.stockAlertQuantity || 0)) {
          alerts.push(
            <Tag color="red" key="lowStock">
              Tồn kho thấp
            </Tag>
          );
        }

        if (
          record.expiryDate &&
          dayjs(record.expiryDate).diff(today, "day") <= sixMonths
        ) {
          alerts.push(
            <Tag color="orange" key="expiring">
              Sắp hết hạn
            </Tag>
          );
        }

        return alerts.length > 0 ? alerts : "---";
      },
    },
    {
      title: "Hạn dùng",
      dataIndex: "expiryDate",
      render: (date) => {
        if (!date) return "---";
        const daysLeft = dayjs(date).diff(dayjs(), "day");
        if (daysLeft <= 180) {
          return <Tag color="orange">{dayjs(date).format("DD/MM/YYYY")}</Tag>;
        }
        return dayjs(date).format("DD/MM/YYYY");
      },
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (status) =>
        status === "active" ? (
          <Tag color="green">Đang bán</Tag>
        ) : (
          <Tag color="red">Ngưng</Tag>
        ),
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleOpenModal(record)}
          >
            Sửa
          </Button>
          <Popconfirm
            title="Xác nhận xóa?"
            onConfirm={() => handleDelete(record._id)}
          >
            <Button danger type="link" icon={<DeleteOutlined />}>
              Xóa
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <>
      <Row>
        <Col
          span={24}
          style={{
            padding: "10px 0 30px",
            fontSize: 20,
            textAlign: "center",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <span style={{ fontWeight: 600, color: "#2A95BF" }}>
            QUẢN LÝ THUỐC
          </span>
        </Col>
      </Row>

      <Row style={{ marginBottom: 16, padding: "0 20px" }}>
        <Col span={24} style={{ textAlign: "center" }}>
          <Input.Search
            placeholder="Tìm theo tên hoặc hoạt chất..."
            size="large"
            allowClear
            enterButton
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{
              width: "70%",
              borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          />
        </Col>
      </Row>

      <Row
        gutter={16}
        style={{ marginBottom: 16, padding: "0 20px", alignItems: "center" }}
      >
        <Col span={6}>
          <Select
            allowClear
            placeholder="Chọn danh mục"
            style={{ width: "100%" }}
            value={filterCategory}
            onChange={(val) => setFilterCategory(val)}
            options={categories.map((c) => ({
              label: c.name,
              value: c._id,
            }))}
          />
        </Col>

        <Col span={6}>
          <Select
            allowClear
            placeholder="Chọn trạng thái"
            style={{ width: "100%" }}
            value={filterStatus}
            onChange={(val) => setFilterStatus(val)}
            options={[
              { label: "Đang bán", value: "active" },
              { label: "Ngưng", value: "inactive" },
            ]}
          />
        </Col>

        <Col span={4}>
          <label style={{ cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={filterLowStock}
              onChange={(e) => setFilterLowStock(e.target.checked)}
              style={{ marginRight: 8 }}
            />
            Tồn kho thấp
          </label>
        </Col>

        <Col span={4}>
          <label style={{ cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={filterExpiring}
              onChange={(e) => setFilterExpiring(e.target.checked)}
              style={{ marginRight: 8 }}
            />
            Sắp hết hạn
          </label>
        </Col>

        <Col span={4} style={{ textAlign: "right" }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => handleOpenModal()}
          >
            Thêm thuốc
          </Button>
        </Col>
      </Row>

      <Table
        rowKey="_id"
        style={{ marginTop: 16 }}
        dataSource={finalData}
        columns={columns}
        pagination={{ pageSize: 5, showSizeChanger: false }}
      />

      <Modal
        open={openModal}
        title={editing ? "CẬP NHẬT THUỐC" : "THÊM THUỐC"}
        onCancel={() => setOpenModal(false)}
        width={700}
        footer={null}
        style={{ top: 20 }}
        bodyStyle={{
          maxHeight: "80vh",
          overflowY: "auto",
          paddingRight: 16,
          paddingBottom: 50,
        }}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="Mã thuốc" name="medicationCode">
            <Input />
          </Form.Item>
          <Form.Item
            label="Tên thuốc"
            name="name"
            rules={[{ required: true, message: "Nhập tên thuốc!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="Danh mục" name="category">
            <Select
              allowClear
              options={categories.map((c) => ({ label: c.name, value: c._id }))}
            />
          </Form.Item>

          <Form.Item label="Hoạt chất" name="ingredient">
            <Input />
          </Form.Item>
          <Form.Item label="Công dụng / chỉ định" name="usage">
            <Input />
          </Form.Item>

          <Form.Item
            label="Đơn vị"
            name="unit"
            rules={[{ required: true, message: "Nhập đơn vị!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="Giá nhập" name="purchasePrice" initialValue={0}>
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item label="Giá bán" name="salePrice" initialValue={0}>
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item label="Tồn kho" name="stock" initialValue={0}>
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            label="Cảnh báo tồn"
            name="stockAlertQuantity"
            initialValue={0}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item label="Hạn dùng" name="expiryDate">
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item label="Số lô" name="batchNumber">
            <Input />
          </Form.Item>

          <div
            style={{
              position: "absolute",
              bottom: 0,
              right: 0,
              width: "100%",
              display: "flex",
              justifyContent: "flex-end",
              padding: "10px 16px",
              background: "#fff",
              borderTop: "1px solid #f0f0f0",
            }}
          >
            <Button onClick={() => setOpenModal(false)}>Cancel</Button>
            <Button
              type="primary"
              onClick={handleSubmit}
              style={{ marginLeft: 8 }}
            >
              OK
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
};

export default QuanLyThuoc;
