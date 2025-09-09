import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Tag,
  Space,
  message,
  Tooltip,
  Modal,
  Row,
  Col,
  Form,
  Input,
  Select,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import {
  fetchAllArticleTopics,
  createArticleTopicService,
  updateArticleTopicService,
  deleteArticleTopicService,
} from "../../../services/admin/admin.services";

const { Option } = Select;

const ArticleTopicManagement = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    setLoading(true);
    try {
      const res = await fetchAllArticleTopics();
      if (res?.data) setTopics(res.data);
    } catch (err) {
      message.error("Lỗi tải danh sách chủ đề");
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = async (values) => {
    try {
      if (selectedTopic) {
        // Cập nhật
        await updateArticleTopicService(selectedTopic._id, values);
        message.success("Cập nhật chủ đề thành công");
      } else {
        // Thêm mới
        await createArticleTopicService(values);
        message.success("Thêm chủ đề thành công");
      }
      setModalVisible(false);
      form.resetFields();
      setSelectedTopic(null);
      loadTopics();
    } catch (err) {
      message.error(err?.response?.data?.message || "Lưu thất bại");
    }
  };

  const handleEdit = (record) => {
    setSelectedTopic(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const showDeleteModal = (id) => {
    setDeleteId(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteArticleTopicService(deleteId);
      message.success("Xóa chủ đề thành công");
      setDeleteModalVisible(false);
      setDeleteId(null);
      loadTopics();
    } catch (err) {
      message.error(err?.response?.data?.message || "Xóa thất bại");
    }
  };

  const columns = [
    { title: "STT", render: (_, __, index) => index + 1, width: 60 },
    { title: "Tên chủ đề", dataIndex: "name" },
    { title: "Slug", dataIndex: "slug" },
    {
      title: "Trạng thái",
      align: "center",
      dataIndex: "isactive",
      render: (isactive) => (
        <Tag color={isactive ? "green" : "red"}>
          {isactive ? "Kích hoạt" : "Ẩn"}
        </Tag>
      ),
    },
    {
      title: "Hành động",
      align: "center",
      render: (_, record) => (
        <Space>
          <Tooltip title="Chỉnh sửa">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Xóa">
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
          DANH SÁCH CHỦ ĐỀ BÀI VIẾT
        </span>
      </div>

      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col />
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setModalVisible(true);
              form.resetFields();
              setSelectedTopic(null);
            }}
          >
            Thêm chủ đề
          </Button>
        </Col>
      </Row>

      <Table
        rowKey="_id"
        dataSource={topics}
        columns={columns}
        loading={loading}
      />

      <Modal
        title={
          <div style={{ textAlign: "center", fontSize: 20, fontWeight: 600 }}>
            {selectedTopic ? "CẬP NHẬT CHỦ ĐỀ" : "THÊM CHỦ ĐỀ"}
          </div>
        }
        open={modalVisible}
        footer={null}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
          setSelectedTopic(null);
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item
            name="name"
            label="Tên chủ đề"
            rules={[{ required: true, message: "Nhập tên chủ đề" }]}
          >
            <Input placeholder="Nhập tên chủ đề..." />
          </Form.Item>

          <Form.Item
            name="slug"
            label="Slug"
            rules={[{ required: true, message: "Nhập slug" }]}
          >
            <Input placeholder="Nhập slug..." />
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
                placeholder: "Nhập mô tả...",
              }}
            />
          </Form.Item>

          {selectedTopic && (
            <Form.Item
              label="Trạng thái"
              name="isactive"
              rules={[{ required: true, message: "Vui lòng chọn trạng thái!" }]}
            >
              <Select>
                <Option value={true}>Kích hoạt</Option>
                <Option value={false}>Ẩn</Option>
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
                  {selectedTopic ? "Cập nhật" : "Thêm chủ đề"}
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
        footer={[
          <Button key="cancel" onClick={() => setDeleteModalVisible(false)}>
            Hủy
          </Button>,
          <Button key="delete" type="primary" danger onClick={confirmDelete}>
            Xóa
          </Button>,
        ]}
      >
        <p>Bạn có chắc muốn xóa chủ đề này?</p>
      </Modal>
    </div>
  );
};

export default ArticleTopicManagement;
