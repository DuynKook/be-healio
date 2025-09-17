import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  message,
  Space,
  Row,
  Col,
  Tag,
  Select,
  Tooltip,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import {
  createPosition,
  deletePosition,
  fetchAllPositons,
  updatePosition,
} from "../../../services/position.api";

const { Option } = Select;
const { Search } = Input;

const PositionManagement = () => {
  const [position, setPosition] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form] = Form.useForm();

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const sortByStatus = (users) => {
    return [...users].sort((a, b) => {
      if (a.status === b.status) return 0;
      if (a.status === "inactive") return 1;
      if (b.status === "inactive") return -1;
      return 0;
    });
  };

  const loadPosition = async () => {
    setLoading(true);
    try {
      const res = await fetchAllPositons();
      if (res?.data) {
        const sortedByCreatedAt = [...res.data].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        const sorted = sortByStatus(sortedByCreatedAt);
        setPosition(sorted);
        setFilteredData(sorted);
      }
    } catch {
      message.error("Lỗi tải danh sách chức vụ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosition();
  }, []);

  // Lọc dữ liệu theo search + status
  useEffect(() => {
    let data = [...position];
    if (searchText) {
      data = data.filter((item) =>
        item.name.toLowerCase().includes(searchText.toLowerCase())
      );
    }
    if (statusFilter !== "all") {
      data = data.filter((item) => item.status === statusFilter);
    }
    setFilteredData(data);
  }, [searchText, statusFilter, position]);

  const handleFinish = async (values) => {
    try {
      const payload = {
        name: values.name,
        description: values.description,
        status: values.status || selected?.status || "active",
      };

      if (selected) {
        await updatePosition(selected._id, payload);
        message.success("Cập nhật chức vụ thành công");
      } else {
        await createPosition(payload);
        message.success("Thêm chức vụ thành công");
      }

      setModalVisible(false);
      form.resetFields();
      setSelected(null);
      loadPosition();
    } catch (err) {
      console.error(err);
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleEdit = (record) => {
    setSelected(record);
    setModalVisible(true);
    form.setFieldsValue({
      name: record.name,
      description: record.description,
      status: record.status,
    });
  };

  const showDeleteModal = (id) => {
    setDeleteId(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    try {
      const res = await deletePosition(deleteId);
      if (res?.message) {
        message.success("Xóa chức vụ thành công");
        setDeleteModalVisible(false);
        setDeleteId(null);
        loadPosition();
      } else {
        message.error("Xóa thất bại!");
      }
    } catch (err) {
      console.error(err);
      message.error(err.response?.data?.message || "Xóa thất bại!");
    }
  };

  const columns = [
    { title: "STT", render: (_, __, index) => index + 1, width: 60 },
    { title: "Tên chức vụ", dataIndex: "name" },
    {
      title: "Mô tả",
      dataIndex: "description",
      ellipsis: true,
      width: 350,
      render: (text) => (
        <div
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 5,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            maxWidth: 300,
          }}
          dangerouslySetInnerHTML={{ __html: text }}
        />
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      align: "center",
      render: (status) => {
        const isactive = status === "active" || status === 1;
        return (
          <Tag color={isactive ? "green" : "red"}>
            {isactive ? "Đang hoạt động" : "Ngưng hoạt động"}
          </Tag>
        );
      },
    },
    {
      title: "Hành động",
      align: "center",
      render: (_, record) => (
        <Space>
          <Tooltip title="Chỉnh sửa chức vụ">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Xóa chức vụ">
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => showDeleteModal(record._id)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <div
        style={{
          padding: "10px 0 20px",
          fontSize: "24px",
          textAlign: "center",
        }}
      >
        <span style={{ fontWeight: "550", color: "#2A95BF" }}>
          QUẢN LÝ CHỨC VỤ
        </span>
      </div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Space size={12}>
            <Input
              placeholder="Tìm theo tên chức vụ..."
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 250, height: 40 }}
            />
            <Select
              value={statusFilter}
              onChange={(value) => setStatusFilter(value)}
              style={{ width: 200, height: 40 }}
            >
              <Option value="all">Tất cả trạng thái</Option>
              <Option value="active">Đang hoạt động</Option>
              <Option value="inactive">Ngưng hoạt động</Option>
            </Select>
          </Space>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setModalVisible(true);
              form.resetFields();
              setSelected(null);
            }}
          >
            Thêm chức vụ
          </Button>
        </Col>
      </Row>

      <Table
        dataSource={filteredData}
        columns={columns}
        loading={loading}
        rowKey="_id"
        pagination={{
          pageSize: 5,
          showSizeChanger: true,
          pageSizeOptions: ["5", "10", "20", "50"],
          showTotal: (total, range) =>
            `${range[0]} - ${range[1]} trong ${total} chức vụ`,
        }}
      />
      <Modal
        title={
          <div style={{ textAlign: "center", fontSize: 20, fontWeight: 600 }}>
            {selected ? "CẬP NHẬT CHỨC VỤ" : "THÊM CHỨC VỤ"}
          </div>
        }
        open={modalVisible}
        footer={null}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
          setSelected(null);
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item
            name="name"
            label="Tên chức vụ"
            rules={[{ required: true, message: "Nhập tên chức vụ" }]}
          >
            <Input placeholder="Nhập tên chức vụ..." />
          </Form.Item>

          <Form.Item
            label="Mô tả"
            name="description"
            rules={[{ required: true, message: "Vui lòng nhập mô tả!" }]}
          >
            <CKEditor
              editor={ClassicEditor}
              data={form.getFieldValue("description") || ""}
              onChange={(event, editor) => {
                const data = editor.getData();
                form.setFieldsValue({ description: data });
              }}
              config={{
                placeholder: "Nhập mô tả chức vụ...",
              }}
            />
          </Form.Item>

          {selected && (
            <Form.Item
              label="Trạng thái"
              name="status"
              rules={[{ required: true, message: "Vui lòng chọn trạng thái!" }]}
            >
              <Select>
                <Option value="active">Đang hoạt động</Option>
                <Option value="inactive">Ngưng hoạt động</Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div
                style={{
                  display: "flex",
                  gap: 20,
                  minWidth: 400,
                  justifyContent: "space-between",
                }}
              >
                <Button type="primary" htmlType="submit">
                  {selected ? "Cập nhật" : "Thêm chức vụ"}
                </Button>
                <Button onClick={() => setModalVisible(false)}>Hủy</Button>
              </div>
            </div>
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title="Xác nhận xóa"
        open={deleteModalVisible}
        onCancel={() => setDeleteModalVisible(false)}
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <Button onClick={() => setDeleteModalVisible(false)}>Hủy</Button>
            <Button danger type="primary" onClick={confirmDelete}>
              Xóa
            </Button>
          </div>
        }
      >
        <p>Bạn có chắc muốn xóa chức vụ này?</p>
      </Modal>
    </div>
  );
};

export default PositionManagement;
