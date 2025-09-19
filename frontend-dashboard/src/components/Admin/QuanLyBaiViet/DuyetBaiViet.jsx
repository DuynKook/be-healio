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
} from "antd";
import { EyeOutlined, CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { fetchAllBaiViet, updateBaiViet } from "../../../services/article.api";

const ApprovePostManagement  = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selected, setSelected] = useState(null);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const res = await fetchAllBaiViet();
      if (res?.data) {
        const pendingPosts = res.data.filter((p) => p.status === "pending");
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

  const handleApprove = async (record) => {
    try {
      await updateBaiViet(record._id, { status: "published", isPublished: true });
      message.success("Duyệt bài viết thành công");
      loadPosts();
    } catch (err) {
      console.error(err);
      message.error("Không thể duyệt bài viết");
    }
  };

  const handleReject = async (record) => {
    try {
      await updateBaiViet(record._id, { status: "rejected" });
      message.success("Từ chối bài viết");
      loadPosts();
    } catch (err) {
      console.error(err);
      message.error("Không thể từ chối bài viết");
    }
  };

  const columns = [
    { title: "STT", render: (_, __, index) => index + 1, width: 60 },
    { title: "Tiêu đề", dataIndex: "title" },
    {
      title: "Tác giả",
      dataIndex: "authorName",
      render: (author) => author || "Người dùng ẩn danh",
    },
    {
      title: "Ngày gửi",
      dataIndex: "createdAt",
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (status) => (
        <Tag color={status === "pending" ? "orange" : "blue"}>
          {status === "pending" ? "Chờ duyệt" : status}
        </Tag>
      ),
    },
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

      <Table
        dataSource={posts}
        columns={columns}
        loading={loading}
        rowKey="_id"
      />

      <Modal
        title={selected?.title}
        open={viewModalVisible}
        footer={null}
        onCancel={() => setViewModalVisible(false)}
        width={800}
      >
        <div dangerouslySetInnerHTML={{ __html: selected?.content || "" }} />
      </Modal>
    </div>
  );
};

export default ApprovePostManagement ;
