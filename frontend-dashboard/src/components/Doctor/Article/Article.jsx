import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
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
  Upload,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, SendOutlined } from "@ant-design/icons";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import SearchComponent from "components/Common/Search/SearchComponent";
import { fetchAllArticleTopics } from "../../../services/articleTopic.api";
import { 
  getArticlesByAuthor, 
  createArticleDraft,
  updateArticleDraft,
  submitArticleDraft,
} from "../../../services/article.api";

const DoctorCreatePost = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form] = Form.useForm();
  const [topics, setTopics] = useState([]);
  const [editorContent, setEditorContent] = useState("");
  const user = useSelector((state) => state.account.user);

  // Tải danh sách bài viết của bác sĩ
  const loadPosts = async () => {
    if (!user._id) return;
    setLoading(true);
    try {
      const res = await getArticlesByAuthor(user._id);
      console.log("ds article", res);
      setArticles(res);
    } catch (err) {
      console.error(err);
      message.error("Lỗi tải danh sách bài viết");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) loadPosts();
  }, [user]);

  useEffect(() => {
  const loadTopics = async () => {
  try {
    const res = await fetchAllArticleTopics();
    console.log("topic", res);
    setTopics(res.data || []);
  } catch (err) {
    console.error(err);
    message.error("Không thể tải danh sách chủ đề");
    setTopics([]);
  }
};
  loadTopics();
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
        topic: selected.topicId || null, 
        seo: {
          keywords: selected.seo?.keywords || [],
          metaDescription: selected.seo?.metaDescription || "",
        },
      });
      setEditorContent(selected.content || "");
    } else {
      form.resetFields();
      setEditorContent("");
    }
  }, [selected, form]);

  // Lưu bài viết nháp
  const handleFinish = async (values) => {
    try {
      const payload = {
        ...values,
        author: user._id,
        topicId: values.topic,
      };
      delete payload.topic;
      if (selected) {
        await updateArticleDraft(selected._id, payload);
        message.success("Cập nhật bài viết nháp thành công");
      } else {
        await createArticleDraft(payload);
        message.success("Tạo bài viết nháp thành công");
      }
      setModalVisible(false);
      form.resetFields();
      setSelected(null);
      loadPosts();
    } catch (err) {
      console.error(err);
      message.error(err?.response?.data?.message || "Có lỗi xảy ra!");
    }
  };

  // Gửi duyệt bài viết (draft -> pending_review)
  const handleSendReview = async (id) => {
    try {
      await submitArticleDraft(id);
      message.success("Đã gửi bài viết chờ duyệt");
      loadPosts();
    } catch (err) {
      console.error(err);
      message.error(err?.response?.data?.message || "Không thể gửi duyệt");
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
      title: "Chủ đề", 
      dataIndex: "topicId", 
      render: (id) => topics.find((t) => t._id === id)?.name || "-",
    },
    { title: "Tóm tắt", dataIndex: "summary" },
    {
      title: "Trạng thái",
      dataIndex: "status",
      align: "center",
      render: renderStatus,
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
          <Tooltip title="Gửi duyệt">
            <Button
              type="link"
              icon={<SendOutlined />}
              onClick={() => handleSendReview(record._id)}
              disabled={record.status === "published"} // ví dụ: disable nếu đã xuất bản
            />
          </Tooltip>
        </Space>
      ),
    }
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
            Thêm bài viết nháp
          </Button>
        </Col>
      </Row>

      <Table dataSource={articles} columns={columns} rowKey="_id" loading={loading} />

      {/* Modal tạo / sửa */}
      <Modal
        title={
          <div style={{ textAlign: "center", fontSize: 20, fontWeight: 600 }}>
            {selected ? "CẬP NHẬT BÀI VIẾT NHÁP" : "THÊM BÀI VIẾT NHÁP"}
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

          <Form.Item 
            label="Chủ đề" 
            name="topic"
            rules={[{ required: true, message: "Vui lòng chọn chủ đề!" }]}
          >
             <Select placeholder="Chọn chủ đề bài viết">
              {topics.map((t) => (
                <Select.Option key={t._id} value={t._id}>
                  {t.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item 
            name="slug" 
            label="Đường dẫn SEO của bài viết"
            rules={[{ required: true, message: "Vui lòng nhập đường dẫn SEO bài viết!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="summary" label="Tóm tắt ngắn">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item
            label="Nội dung"
            name="content"
            rules={[{ required: true, message: "Vui lòng nhập nội dung!" }]}
          >
            <CKEditor
              editor={ClassicEditor}
              data={editorContent}
              onChange={(event, editor) => {
                const data = editor.getData();
                setEditorContent(data);      
                form.setFieldsValue({ content: data }); 
              }}
            />
          </Form.Item>

          <Form.Item name="thumbnail" label="Ảnh đại diện">
            <Upload
              listType="picture-card"
              maxCount={1}
              beforeUpload={() => false} // không upload tự động
              onChange={({ file }) => {
                // tự upload file lên server của bạn, rồi set URL
                if (file.originFileObj) {
                  const url = URL.createObjectURL(file.originFileObj);
                  form.setFieldsValue({ thumbnail: url });
                }
              }}
            >
              <div>Upload</div>
            </Upload>
          </Form.Item>

          <Form.Item name="tags" label="Tags">
            <Select mode="tags" placeholder="Thêm tags" />
          </Form.Item>

          <Form.Item label="Từ khoá SEO" name={["seo", "keywords"]}>
            <Select mode="tags" placeholder="Nhập từ khoá SEO" />
          </Form.Item>

          <Form.Item
            label="Mô tả SEO"
            name={["seo", "metaDescription"]}
            rules={[{ max: 160, message: "Mô tả SEO không nên dài quá 160 ký tự" }]}
          >
            <Input.TextArea rows={2} placeholder="Mô tả ngắn cho SEO (meta description)" />
          </Form.Item>

          <Form.Item>
            <div style={{ display: "flex", justifyContent: "center", gap: 20 }}>
              <Button type="primary" htmlType="submit">
                Lưu nháp
              </Button>
              <Button onClick={() => setModalVisible(false)}>Hủy</Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default DoctorCreatePost;
