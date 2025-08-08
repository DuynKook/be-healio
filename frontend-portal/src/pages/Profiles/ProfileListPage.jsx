import { Link } from "react-router-dom";
import dayjs from "dayjs";
import {
  Row,
  Col,
  Button,
  Card,
  Empty,
  List,
  Avatar,
  Typography,
  Popconfirm,
  message,
} from "antd";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { findPatientProfilesByUserID } from "services/patient/patient.services";
import {
  ArrowRightOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import "./ProfileList.scss"; // Assuming you have a CSS file for styles

const { Text } = Typography;

const ProfileListPage = () => {
  const [profile, setProfile] = useState([]);
  const [expandedProfileId, setExpandedProfileId] = useState(null);
  const acc = useSelector((state) => state.account.user);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const getProfile = async () => {
    if (!acc?._id) return;
    setLoading(true);
    try {
      const res = await findPatientProfilesByUserID(acc._id);
      if (Array.isArray(res?.data) && res.data.length > 0) {
        setProfile(res.data);
      } else {
        setProfile([]);
      }
    } catch (error) {
      console.error("Lỗi khi lấy hồ sơ:", error);
      setProfile([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfile();
  }, [acc?._id]);

  const handleDelete = (id) => {
    message.success(`Đã xóa hồ sơ ${id}`);
    // TODO: Gọi API xoá
  };

  const handleEdit = (id) => {
    message.info(`Sửa hồ sơ ${id}`);
    navigate(`/user/dashboard/cap-nhat-ho-so/${id}`);
  };

  const handleContinue = (profileId) => {
    const selected = profile.find((p) => p._id === profileId);
    console.log("Selected Profile:", selected);
    if (!selected) {
      message.error("Không tìm thấy hồ sơ đã chọn");
      return;
    }

    // Lưu hồ sơ đã chọn vào localStorage
    localStorage.setItem("selectedProfile", JSON.stringify(selected));
    // Lấy URL booking đã lưu
    const redirectUrl = localStorage.getItem("redirectBooking") || "/";
    // localStorage.removeItem("redirectBooking");

    navigate(redirectUrl);
  };

  return (
    <Row gutter={16} style={{ margin: 50 }}>
      <Col span={12} offset={6}>
        <Card title="Chọn hồ sơ bệnh nhân">
          <List
            loading={loading}
            itemLayout="vertical"
            dataSource={profile}
            renderItem={(item) => {
              const isExpanded = expandedProfileId === item._id;
              return (
                <List.Item
                  onClick={() =>
                    setExpandedProfileId(isExpanded ? null : item._id)
                  }
                  style={{
                    border: `1px solid ${isExpanded ? "#1890ff" : "#ddd"}`,
                    borderRadius: 8,
                    marginBottom: 12,
                    padding: 12,
                    cursor: "pointer",
                    background: isExpanded ? "#e6f7ff" : "#fff",
                  }}
                >
                  <List.Item.Meta
                    avatar={<Avatar src={`/uploads/${item.image || ""}`} />}
                    title={
                      <Text strong style={{ color: "#1890ff" }}>
                        {item.fullName}
                      </Text>
                    }
                    description={
                      <>
                        <div>
                          Ngày sinh:{" "}
                          {dayjs(item.dateOfBirth).format("DD/MM/YYYY")}
                        </div>
                        <div>Số điện thoại: {item.phoneNumber}</div>
                        <div>
                          Địa chỉ: {item.address?.streetDetail},{" "}
                          {item.address?.ward}, {item.address?.district},{" "}
                          {item.address?.province}
                        </div>
                      </>
                    }
                  />
                  {isExpanded && (
                    <div
                      style={{
                        marginTop: 12,
                        display: "flex",
                        gap: 12, // khoảng cách hợp lý giữa các nút
                      }}
                      onClick={(e) => e.stopPropagation()} // tránh đóng khi bấm nút
                    >
                      <Popconfirm
                        style={{ width: 8 }}
                        title="Xóa hồ sơ?"
                        description="Bạn có chắc chắn muốn xóa hồ sơ này?"
                        onConfirm={() => handleDelete(item._id)}
                        okText="Xóa"
                        cancelText="Hủy"
                        okType="default"
                        okButtonProps={{
                          style: {
                            backgroundColor: "#ff4d4f",
                            borderColor: "#ff4d4f",
                            color: "#fff",
                          },
                        }}
                        cancelButtonProps={{
                          style: {
                            backgroundColor: "#fff",
                            borderColor: "#d9d9d9",
                            color: "#000",
                          },
                        }}
                        getPopupContainer={(trigger) => trigger.parentElement}
                        placement="topLeft"
                      >
                        <Button icon={<DeleteOutlined />} danger>
                          Xóa
                        </Button>
                      </Popconfirm>

                      <Button
                        icon={<EditOutlined />}
                        style={{ padding: "0 8px" }}
                        onClick={() => handleEdit(item._id)}
                      >
                        Sửa
                      </Button>

                      <Button
                        type="primary"
                        icon={<ArrowRightOutlined />}
                        style={{ padding: "0 8px" }}
                        onClick={() => handleContinue(item._id)}
                      >
                        Tiếp tục
                      </Button>
                    </div>
                  )}
                </List.Item>
              );
            }}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="Chưa có hồ sơ"
                />
              ),
            }}
          />
          {/* <div style={{ textAlign: "center", marginTop: 16 }}>
            <Button
              type="dashed"
              icon={<PlusOutlined />}
              style={{
                borderColor: "#1890ff",
                color: "#1890ff",
                borderRadius: 8,
                fontWeight: 500,
                padding: "0 16px",
                height: 40,
                width: "auto",
                fontSize: 16,
              }}
              onClick={() => navigate("/user/dashboard/tao-ho-so")}
            >
              Thêm hồ sơ
            </Button>
          </div> */}
        </Card>
      </Col>
    </Row>
  );
};

export default ProfileListPage;
