import { useEffect, useState } from "react";
import {
  fetchListMedicationCategory,
  createMedicationCategory,
  updateMedicationCategory,
  deleteMedicationCategory,
} from "services/medicationCategory.api";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Popconfirm,
  Tag,
  Row,
  Col,
  Select,
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";

const QuanLyDanhMucThuoc = () => {
  const [data, setData] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const loadData = async () => {
    const res = await fetchListMedicationCategory();
    setData(res.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (record = null) => {
    setEditing(record);
    if (record) {
      form.setFieldsValue(record);
    } else {
      form.resetFields();
    }
    setOpenModal(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    if (editing) {
      await updateMedicationCategory(editing._id, values);
    } else {
      await createMedicationCategory(values);
    }
    loadData();
    setOpenModal(false);
  };

  const handleDelete = async (id) => {
    await deleteMedicationCategory(id);
    loadData();
  };

  const filteredData = data.filter((item) => {
    const text = searchText.toLowerCase();
    const matchText =
      item.name.toLowerCase().includes(text) ||
      item.description?.toLowerCase().includes(text);

    const matchStatus = filterStatus ? item.status === filterStatus : true;

    return matchText && matchStatus;
  });

  const columns = [
    {
      title: "Tên danh mục",
      dataIndex: "name",
    },
    {
      title: "Mô tả",
      dataIndex: "description",
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (status) =>
        status === "active" ? (
          <Tag color="green">Đang dùng</Tag>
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
            QUẢN LÝ DANH MỤC THUỐC
          </span>
        </Col>
      </Row>

      <Row
        gutter={24}
        style={{
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
        }}
      >
        <Col span={5}>
          <Select
            allowClear
            style={{ width: "100%" }}
            placeholder="Chọn trạng thái"
            value={filterStatus}
            onChange={(val) => setFilterStatus(val)}
            options={[
              { label: "Đang dùng", value: "active" },
              { label: "Ngưng", value: "inactive" },
            ]}
          />
        </Col>

        <Col span={13}>
          <Input.Search
            placeholder="Tìm theo tên hoặc mô tả..."
            size="large"
            allowClear
            enterButton
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{
              width: "100%",
              borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          />
        </Col>

        <Col span={6} style={{ textAlign: "right" }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => handleOpenModal()}
            style={{ width: "auto" }}
          >
            Thêm danh mục thuốc
          </Button>
        </Col>
      </Row>

      <Table
        style={{ marginTop: 16 }}
        rowKey="_id"
        dataSource={filteredData}
        columns={columns}
        pagination={{
          pageSize: 4,
          showSizeChanger: false,
        }}
      />

      <Modal
        open={openModal}
        title={editing ? "Cập nhật danh mục" : "Thêm danh mục"}
        onCancel={() => setOpenModal(false)}
        footer={null}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Tên danh mục"
            name="name"
            rules={[{ required: true, message: "Nhập tên!" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="Mô tả" name="description">
            <Input.TextArea />
          </Form.Item>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 16,
              gap: 8,
            }}
          >
            <Button onClick={() => setOpenModal(false)}>Cancel</Button>
            <Button type="primary" onClick={handleSubmit}>
              OK
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
};

export default QuanLyDanhMucThuoc;
