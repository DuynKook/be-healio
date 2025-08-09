import dayjs from "dayjs";
import {
  Row,
  Col,
  Button,
  Card,
  Modal,
  Form,
  Input,
  Select,
  Typography,
  message,
  DatePicker,
} from "antd";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  createPatientProfile,
  findPatientProfilesByUserID,
} from "services/patient/patient.services";

const { Option } = Select;
const { Text } = Typography;

const ProfileCreateFormPage = () => {
  const [profile, setProfile] = useState([]);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formAdd] = Form.useForm();
  const acc = useSelector((state) => state.account.user);
  const navigate = useNavigate();
  console.log("Account data:", acc);

  const getProfile = async () => {
    if (!acc?._id) return;
    setLoading(true);
    try {
      const res = await findPatientProfilesByUserID(acc._id);
      console.log("Profile data:", res);
      // Kiểm tra dữ liệu trả về có phải array hay không
      if (Array.isArray(res?.data) && res.data.length > 0) {
        setProfile(res.data);
        setSelectedProfile(res.data[0]);
      } else {
        setProfile([]);
        setSelectedProfile(null);
      }
    } catch (error) {
      console.error("Lỗi khi lấy hồ sơ:", error);
      setProfile([]);
      setSelectedProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfile();
  }, [acc?._id]);

  const renderGender = (gender) => {
    return ["Nam", "Nữ", "Khác"].includes(gender) ? gender : "Chưa cập nhật";
  };
  const handleCreate = async () => {
    try {
      const values = await formAdd.validateFields(); // validate trước
      console.log("values:", values);
      console.log("id:", acc._id);
      const dataToSend = {
        patientId: acc._id,
        fullName: values.fullName?.trim() || "",
        phoneNumber: values.phoneNumber?.trim() || "",
        dateOfBirth: values.dateOfBirth?.toISOString() || null,
        gender: values.gender,
        email: values.email?.trim() || "",
        identityNumber: values.identityNumber?.trim() || "",
        occupation: values.occupation?.trim() || "",
        ethnicity: values.ethnicity?.trim() || "",
        insuranceNumber: values.insuranceNumber?.trim(),

        address: {
          province: values.address?.province?.trim() || "",
          district: values.address?.district?.trim() || "",
          ward: values.address?.ward?.trim() || "",
          streetDetail: values.address?.streetDetail?.trim() || "",
        },
      };

      console.log("dataToSend", dataToSend);
      const res = await createPatientProfile(dataToSend);

      if (res?.data?.success) {
        message.success("Thêm hồ sơ thành công");
        // Lưu hồ sơ vừa tạo vào localStorage để trang đặt lịch dùng
        localStorage.setItem(
          "selectedProfile",
          JSON.stringify(res.data.profile)
        );

        // Reset form
        formAdd.resetFields();

        const redirectUrl = localStorage.getItem("redirectBooking") || "/";
        localStorage.removeItem("redirectBooking");
        navigate(redirectUrl);
      } else {
        message.error(res?.data?.message || "Thêm hồ sơ thất bại");
      }
    } catch (error) {
      console.error("Lỗi khi thêm hồ sơ:", error);
      message.error("Thêm hồ sơ thất bại");
    }
  };

  return (
    <>
      <Row gutter={16} align={"center"} style={{ margin: 50 }}>
        {/* Chi tiết hồ sơ */}
        <Col span={16}>
          <Card
            style={{
              backgroundColor: "#fff",
              borderRadius: 12,
              boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
              padding: 24,
              border: "1px solid #f0f0f0",
            }}
            title={
              <div
                style={{
                  textAlign: "center",
                  fontSize: 22,
                  fontWeight: 600,
                  color: "#1890ff",
                }}
              >
                Tạo mới hồ sơ
              </div>
            }
          >
            <Form
              form={formAdd}
              onFinish={handleCreate}
              layout="vertical"
              style={{ marginTop: 8 }}
            >
              <Row gutter={[16, 0]}>
                {/* Họ tên và ngày sinh */}
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Họ và tên"
                    name="fullName"
                    rules={[
                      { required: true, message: "Vui lòng nhập họ tên" },
                    ]}
                    hasFeedback
                  >
                    <Input placeholder="VD: NGUYỄN VĂN BẢO" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Ngày sinh"
                    name="dateOfBirth"
                    rules={[
                      { required: true, message: "Vui lòng chọn ngày sinh" },
                    ]}
                    hasFeedback
                  >
                    <DatePicker
                      format="DD/MM/YYYY"
                      style={{ width: "100%" }}
                      placeholder="Chọn ngày sinh"
                    />
                  </Form.Item>
                </Col>
              </Row>

              {/* Số điện thoại và giới tính */}
              <Row gutter={[16, 0]}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Số điện thoại"
                    name="phoneNumber"
                    rules={[
                      {
                        required: true,
                        message: "Vui lòng nhập số điện thoại",
                      },
                      {
                        pattern: /^0\d{9}$/,
                        message: "Số điện thoại phải 10 số",
                      },
                    ]}
                    hasFeedback
                  >
                    <Input placeholder="Nhập số điện thoại" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Giới tính"
                    name="gender"
                    rules={[
                      { required: true, message: "Vui lòng chọn giới tính" },
                    ]}
                    hasFeedback
                  >
                    <Select placeholder="Chọn giới tính">
                      <Option value="1">Nam</Option>
                      <Option value="0">Nữ</Option>
                      <Option value="2">Khác</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              {/* Email và CCCD */}
              <Row gutter={[16, 0]}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[{ type: "email", message: "Email không hợp lệ" }]}
                    hasFeedback
                  >
                    <Input placeholder="Nhập địa chỉ email" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="CCCD/CMND"
                    name="identityNumber"
                    rules={[
                      { required: true, message: "Vui lòng nhập CCCD/CMND" },
                      { pattern: /^\d{9,12}$/, message: "Từ 9-12 chữ số" },
                    ]}
                    hasFeedback
                  >
                    <Input placeholder="Nhập số CCCD/CMND" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Bảo hiểm YT"
                    name="insuranceNumber"
                    rules={[
                      {
                        required: true,
                        message: "Vui lòng nhập số bảo hiểm YT",
                      },
                      { pattern: /^\d{9,12}$/, message: "Từ 9-12 chữ số" },
                    ]}
                    hasFeedback
                  >
                    <Input placeholder="Nhập số bảo hiểm YT" />
                  </Form.Item>
                </Col>
              </Row>

              {/* Nghề nghiệp và dân tộc */}
              <Row gutter={[16, 0]}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Nghề nghiệp"
                    name="occupation"
                    rules={[{ required: true }]}
                    hasFeedback
                  >
                    <Input placeholder="Nhập nghề nghiệp" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Dân tộc"
                    name="ethnicity"
                    rules={[{ required: true }]}
                    hasFeedback
                  >
                    <Input placeholder="Nhập dân tộc" />
                  </Form.Item>
                </Col>
              </Row>

              {/* Địa chỉ */}
              <Row gutter={[16, 0]}>
                <Col xs={24} md={8}>
                  <Form.Item
                    label="Tỉnh/Thành phố"
                    name={["address", "province"]}
                    rules={[{ required: true }]}
                    hasFeedback
                  >
                    <Input placeholder="Nhập tỉnh/thành phố" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item
                    label="Quận/Huyện"
                    name={["address", "district"]}
                    rules={[{ required: true }]}
                    hasFeedback
                  >
                    <Input placeholder="Nhập quận/huyện" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item
                    label="Phường/Xã"
                    name={["address", "ward"]}
                    rules={[{ required: true }]}
                    hasFeedback
                  >
                    <Input placeholder="Nhập phường/xã" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                label="Địa chỉ chi tiết"
                name={["address", "streetDetail"]}
                rules={[{ required: true }]}
                hasFeedback
              >
                <Input placeholder="Nhập số nhà, tên đường, thôn xóm..." />
              </Form.Item>

              {/* Button actions */}
              <div
                style={{
                  marginTop: 20,
                  display: "flex",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <Button
                  style={{
                    width: 80,
                    height: 32,
                    borderRadius: 6,
                  }}
                  onClick={() => {
                    formAdd.resetFields();
                  }}
                >
                  Hủy
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  style={{
                    width: 80,
                    height: 32,
                    borderRadius: 6,
                  }}
                >
                  Tạo mới
                </Button>
              </div>
            </Form>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default ProfileCreateFormPage;
