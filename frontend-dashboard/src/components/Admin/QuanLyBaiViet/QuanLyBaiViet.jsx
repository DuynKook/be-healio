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
  Switch,
  Col,
  Tag,
  Select,
  Tooltip,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { createBaiViet, fetchAllBaiViet, updateBaiViet } from "../../../services/article.api";


const { Option } = Select;

const PostManagement = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form] = Form.useForm();

  const loadPosts = async () => {
    setLoading(true);
    try {
      const res = await fetchAllBaiViet();
      if (res?.data){
        const publishedPosts = res.data.filter(post => post.status === "published");
        setPosts(publishedPosts);
      }
    } catch {
      message.error("Lỗi tải danh sách bài viết");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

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
        content: selected.content || "",
        isPublished: selected.isPublished || false,
      });
    }
  }, [selected, form]);

  const handleFinish = async (values) => {
    try {
      const payload = {
        title: values.title,
        content: values.content,
        status: values.status || selected?.status || "published",
      };

      if (selected) {
        await updateBaiViet(selected._id, payload);
        message.success("Cập nhật bài viết thành công");
      } else {
        await createBaiViet(payload);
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

  const handleEdit = (record) => {
    setSelected(record);
    setModalVisible(true);
  };

  const showDeleteModal = (id) => {
    setDeleteId(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    try {
      // const res = await deletePost(deleteId);
      if (res?.message) {
        message.success("Xóa bài viết thành công");
        setDeleteModalVisible(false);
        setDeleteId(null);
        loadPosts();
      } else {
        message.error("Xóa thất bại!");
      }
    } catch (err) {
      console.error(err);
      message.error(err.response?.data?.message || "Xóa thất bại!");
    }
  };

  const renderStatus = (status) => {
    switch (status) {
      case "draft":
        return <Tag color="default">Nháp</Tag>;
      case "pending_review":
        return <Tag color="orange">Chờ duyệt</Tag>;
      case "published":
        return <Tag color="green">Đã xuất bản</Tag>;
      case "rejected":
        return <Tag color="red">Từ chối</Tag>;
      default:
        return <Tag>Không rõ</Tag>;
    }
  };

  const columns = [
  { title: "STT", render: (_, __, index) => index + 1, width: 60 },
  { title: "Tiêu đề", dataIndex: "title" },
  {
      title: "Tác giả",
      dataIndex: "author",
      render: (author) => author?.fullName || "Người dùng ẩn danh",
    },
  {
    title: "Nội dung",
    dataIndex: "content",
    ellipsis: true,
    width: 350,
    render: (text) => (
      <div
        style={{
          display: "-webkit-box",
          WebkitLineClamp: 4,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          maxWidth: 300,
        }}
        dangerouslySetInnerHTML={{ __html: text }}
      />
    ),
  },
  {
    title: "Ngày xuất bản",
    dataIndex: "publishedAt",
    render: (date) => new Date(date).toLocaleDateString(),
  },
  {
    title: "Trạng thái",
    dataIndex: "status",
    align: "center",
    render: renderStatus
  },
  {
    title: "Hành động",
    align: "center",
    render: (_, record) => (
      <Space>
        <Tooltip title="Chỉnh sửa bài viết">
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
        </Tooltip>
        <Tooltip title="Xóa bài viết">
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
      <div style={{ padding: "10px 0 20px", fontSize: "24px", textAlign: "center" }}>
        <span style={{ fontWeight: "550", color: "#2A95BF" }}>
          DANH SÁCH BÀI VIẾT
        </span>
      </div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Space size={12}>
            <Input
              placeholder="Tìm kiếm bài viết ...."
              // value={searchText}
              // onChange={(e) => setSearchText(e.target.value)}
              allowClear
              style={{ width: 250, height: 40 }}
            />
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
            Thêm bài viết
          </Button>
        </Col>
      </Row>

      <Table dataSource={posts} columns={columns} loading={loading} rowKey="_id" />

      <Modal
        title={
          <div style={{ textAlign: "center", fontSize: 20, fontWeight: 600 }}>
            {selected? "CẬP NHẬT BÀI VIẾT" : "THÊM BÀI VIẾT"}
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
          data={selected?.content || ""} // dùng selected trực tiếp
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
            <Option value="Blog">Blog</Option>
            <Option value="Tư vấn">Tư vấn</Option>
            <Option value="Tin tức">Tin tức</Option>
          </Select>
        </Form.Item>

        <Form.Item name="relatedDoctorIds" label="Bác sĩ liên quan">
          <Select mode="multiple" placeholder="Chọn bác sĩ">
            {/* Lấy danh sách bác sĩ từ API */}
          </Select>
        </Form.Item>

        <Form.Item name="relatedDepartmentId" label="Khoa liên quan">
          <Select placeholder="Chọn khoa">
            {/* Lấy danh sách khoa từ API */}
          </Select>
        </Form.Item>

        <Form.Item name="topicId" label="Chủ đề">
          <Select placeholder="Chọn chủ đề">
            {/* Lấy danh sách chủ đề từ API */}
          </Select>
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

        <Form.Item label="Trạng thái" name="isPublished" valuePropName="checked">
          <Switch checkedChildren="Xuất bản" unCheckedChildren="Nháp" />
        </Form.Item>

        <Form.Item>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <div style={{ display: "flex", gap: 20, minWidth: 400, justifyContent: "space-between" }}>
              <Button type="primary" htmlType="submit">Lưu</Button>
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
        <p>Bạn có chắc muốn xóa bài viết này?</p>
      </Modal>
    </div>
  );
};

export default PostManagement;
