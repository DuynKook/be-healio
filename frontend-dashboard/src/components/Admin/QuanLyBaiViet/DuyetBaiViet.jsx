import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  message,
  Space,
  Tag,
  Tooltip,
  Row,
  Col,
  Image,
  Descriptions,
} from "antd";
import { EyeOutlined, CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { 
  fetchAllBaiViet, 
  updateArticlePublishStatus } from "../../../services/article.api";

const ApprovePostManagement = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selected, setSelected] = useState(null);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const res = await fetchAllBaiViet();
      if (res?.data) {
        const pendingPosts = res.data.filter((p) => p.status === "pending_review");
        setPosts(pendingPosts);
      }
    } catch (err) {
      message.error("Lỗi tải danh sách bài viết cần duyệt");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const formatDate = (date) => {
    const d = new Date(date);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  const handleApprove = async (record) => {
    try {
      await updateArticlePublishStatus(record._id, "approve");
      message.success("Duyệt bài viết thành công");
      loadPosts();
    } catch (err) {
      console.error(err);
      message.error("Không thể duyệt bài viết");
    }
  };

  const handleReject = async (record) => {
    let reason = "";
    Modal.confirm({
      title: "Lý do từ chối",
      content: (
        <input
          type="text"
          placeholder="Nhập lý do từ chối"
          style={{ width: "100%", padding: 5 }}
          onChange={(e) => (reason = e.target.value)}
        />
      ),
      onOk: async () => {
        try {
          await updateArticlePublishStatus(record._id, "reject", reason);
          message.success("Từ chối bài viết thành công");
          loadPosts();
        } catch (err) {
          console.error(err);
          message.error("Không thể từ chối bài viết");
        }
      },
    });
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
      title: "Ngày gửi",
      dataIndex: "createdAt",
      render: (date) => new Date(date).toLocaleDateString(),
    },
    { title: "Trạng thái", dataIndex: "status", render: renderStatus },
    {
      title: "Hành động",
      align: "center",
      render: (_, record) => (
        <Space>
          <Tooltip title="Xem nội dung">
            <Button
              icon={<EyeOutlined />}
              onClick={() => {
                setSelected(record);
                setViewModalVisible(true);
              }}
            />
          </Tooltip>
          <Tooltip title="Duyệt">
            <Button
              type="primary"
              icon={<CheckOutlined />}
              onClick={() => handleApprove(record)}
            />
          </Tooltip>
          <Tooltip title="Từ chối">
            <Button
              danger
              icon={<CloseOutlined />}
              onClick={() => handleReject(record)}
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
          DUYỆT BÀI VIẾT NGƯỜI DÙNG GỬI
        </span>
      </div>

      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <div style={{ fontSize: 16, color: "#666" }}>
            Tổng số bài viết chờ duyệt: {posts.length}
          </div>
        </Col>
      </Row>

      <Table dataSource={posts} columns={columns} loading={loading} rowKey="_id" />

<Modal
  title={selected?.title || "Chi tiết bài viết"}
  open={viewModalVisible}
  footer={null}
  onCancel={() => setViewModalVisible(false)}
  width={900}
>
  {selected && (
    <>
      <Descriptions bordered column={1} size="middle">
        <Descriptions.Item label="Tiêu đề">{selected.title}</Descriptions.Item>
        <Descriptions.Item label="Tác giả">{selected.author?.fullName || "Ẩn danh"}</Descriptions.Item>
        <Descriptions.Item label="Ngày gửi">
          {formatDate(selected.createdAt)}
        </Descriptions.Item>
        <Descriptions.Item label="Trạng thái">{renderStatus(selected.status)}</Descriptions.Item>
        {selected.topicId && (
          <Descriptions.Item label="Chủ đề">{selected.topicId.name}</Descriptions.Item>
        )}
        {selected.summary && (
          <Descriptions.Item label="Tóm tắt">{selected.summary}</Descriptions.Item>
        )}
        {selected.tags?.length > 0 && (
          <Descriptions.Item label="Tags">{selected.tags.join(", ")}</Descriptions.Item>
        )}
        {selected.thumbnail && (
          <Descriptions.Item label="Ảnh đại diện">
            <Image src={selected.thumbnail} width={200} />
          </Descriptions.Item>
        )}
        {selected.seo?.keywords?.length > 0 && (
          <Descriptions.Item label="Từ khóa SEO">{selected.seo.keywords.join(", ")}</Descriptions.Item>
        )}
        {selected.seo?.metaDescription && (
          <Descriptions.Item label="Mô tả SEO">{selected.seo.metaDescription}</Descriptions.Item>
        )}
        {selected.content && (
          <Descriptions.Item label="Nội dung">
            <div dangerouslySetInnerHTML={{ __html: selected.content }} />
          </Descriptions.Item>
        )}
      </Descriptions>
    </>
  )}
</Modal>
    </div>
  );
};

export default ApprovePostManagement;
