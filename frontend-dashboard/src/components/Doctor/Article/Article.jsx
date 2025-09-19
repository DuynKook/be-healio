import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  message,
  Row,
  Col,
  Space,
  Tooltip,
  Form,
  Input,
  Select,
  Tag,
  Switch,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import SearchComponent from "components/Common/Search/SearchComponent";

// Giả lập API
// import { fetchAllBaiViet, createBaiViet, updateBaiViet, deletePost } from "services/article.api";

const DoctorCreatePost = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form] = Form.useForm();

  // Tải danh sách bài viết
  const loadPosts = async () => {
    setLoading(true);
    try {
      // const res = await fetchAllBaiViet();
      // if (res?.data) setArticles(res.data);
      setArticles([
        { _id: "1", title: "Bài viết mẫu", summary: "Tóm tắt", isPublished: true },
      ]);
    } catch {
      message.error("Lỗi tải danh sách bài viết");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // Gán dữ liệu vào form khi chọn chỉnh sửa
  useEffect(() => {
    if (selected) {
      form.setFieldsValue({
        title: selected.title || "",
        slug: selected.slug || "",
        summary: selected.summary || "",
        content: selected.content || "",
        thumbnail: selected.thumbnail || "",
        tags: selected.tags || [],
        category: selected.category || "",
        relatedDoctorIds: selected.relatedDoctorIds || [],
        relatedDepartmentId: selected.relatedDepartmentId || "",
        topicId: selected.topicId || "",
        isPublished: selected.isPublished || false,
      });
    }
  }, [selected, form]);

  // Lưu bài viết
  const handleFinish = async (values) => {
    try {
      const payload = { ...values };
      if (selected) {
        // await updateBaiViet(selected._id, payload);
        message.success("Cập nhật bài viết thành công");
      } else {
        // await createBaiViet(payload);
        message.success("Thêm bài viết thành công");
      }
      setModalVisible(false);
      form.resetFields();
      setSelected(null);
      loadPosts();
    } catch (err) {
      console.error(err);
      message.error("Có lỗi xảy ra!");
    }
  };

  // Xóa bài viết
  const confirmDelete = async () => {
    try {
      // await deletePost(deleteId);
      message.success("Xóa bài viết thành công");
      setDeleteModalVisible(false);
      setDeleteId(null);
      loadPosts();
    } catch (err) {
      console.error(err);
      message.error("Xóa thất bại!");
    }
  };

  // Tìm kiếm (lọc tại chỗ)
  const handleSearch = (keyword) => {
    const lower = keyword.toLowerCase();
    const filtered = articles.filter(
      (a) =>
        a.title?.toLowerCase().includes(lower) ||
        a.summary?.toLowerCase().includes(lower)
    );
    setArticles(filtered);
  };

  const columns = [
    { title: "STT", render: (_, __, index) => index + 1, width: 60 },
    { title: "Tiêu đề", dataIndex: "title" },
    { title: "Tóm tắt", dataIndex: "summary" },
    {
      title: "Trạng thái",
      dataIndex: "isPublished",
      align: "center",
      render: (val) => (
        <Tag color={val ? "green" : "red"}>{val ? "Đã xuất bản" : "Nháp"}</Tag>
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
              onClick={() => {
                setSelected(record);
                setModalVisible(true);
              }}
            />
          </Tooltip>
          <Tooltip title="Xóa">
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => {
                setDeleteId(record._id);
                setDeleteModalVisible(true);
              }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Row>
        <Col span={24} style={{ padding: "10px 0 30px", fontSize: 20, textAlign: "center" }}>
          <span style={{ fontWeight: 550, color: "#2A95BF" }}>DANH SÁCH BÀI VIẾT</span>
        </Col>
      </Row>

      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <div style={{ width: 400, maxWidth: "100%" }}>
            <SearchComponent onSearch={handleSearch} placeholder="Tìm kiếm bài viết..." />
          </div>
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
            Thêm bài viết
          </Button>
        </Col>
      </Row>

      <Table dataSource={articles} columns={columns} rowKey="_id" loading={loading} />

      {/* Modal tạo / sửa */}
      <Modal
        title={
          <div style={{ textAlign: "center", fontSize: 20, fontWeight: 600 }}>
            {selected ? "CẬP NHẬT BÀI VIẾT" : "THÊM BÀI VIẾT"}
          </div>
        }
        open={modalVisible}
        footer={null}
        width={700}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
          setSelected(null);
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item
            name="title"
            label="Tiêu đề"
            rules={[{ required: true, message: "Nhập tiêu đề bài viết" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="slug" label="Slug">
            <Input />
          </Form.Item>

          <Form.Item name="summary" label="Tóm tắt">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item
            label="Nội dung"
            name="content"
            rules={[{ required: true, message: "Vui lòng nhập nội dung!" }]}
          >
            <CKEditor
              editor={ClassicEditor}
              data={form.getFieldValue("content") || ""}
              onChange={(event, editor) => {
                const data = editor.getData();
                form.setFieldsValue({ content: data });
              }}
            />
          </Form.Item>

          <Form.Item name="thumbnail" label="Thumbnail URL">
            <Input />
          </Form.Item>

          <Form.Item name="tags" label="Tags">
            <Select mode="tags" placeholder="Thêm tags" />
          </Form.Item>

          <Form.Item name="category" label="Chuyên mục">
            <Select>
              <Select.Option value="Blog">Blog</Select.Option>
              <Select.Option value="Tư vấn">Tư vấn</Select.Option>
              <Select.Option value="Tin tức">Tin tức</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <div style={{ display: "flex", justifyContent: "center", gap: 20 }}>
              <Button type="primary" htmlType="submit">
                Lưu
              </Button>
              <Button onClick={() => setModalVisible(false)}>Hủy</Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal xóa */}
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
        <p>Bạn có chắc muốn xóa bài viết này?</p>
      </Modal>
    </>
  );
};

export default DoctorCreatePost;
