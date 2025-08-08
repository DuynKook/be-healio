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
import {
  updatePatientProfile,
  fetchPatientProfilesById,
} from "services/patient/patient.services";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

const { Option } = Select;
const { Text } = Typography;

const ProfileUpdateFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [profile, setProfile] = useState([]);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formEdit] = Form.useForm();
  const acc = useSelector((state) => state.account.user);
  console.log("Account data:", acc);

  const getProfile = async () => {
    setLoading(true);
    try {
      const res = await fetchPatientProfilesById(id);
      console.log("Profile data:", res);

      if (res?.data) {
        const profileData = res.data;

        setProfile(profileData);
        setSelectedProfile(profileData);

        // Set thẳng vào formEdit bằng profileData (không dùng selectedProfile)
        formEdit.setFieldsValue({
          fullName: profileData.fullName || "",
          phoneNumber: profileData.phoneNumber || "",
          dateOfBirth: profileData.dateOfBirth
            ? dayjs(profileData.dateOfBirth)
            : null,
          gender: profileData.gender === true ? "1" : "0",
          email: profileData.email || "",
          identityNumber: profileData.identityNumber || "",
          occupation: profileData.occupation || "",
          ethnicity: profileData.ethnicity || "",
          insuranceNumber: profileData.insuranceNumber || "",
          address: {
            province: profileData.address?.province || "",
            district: profileData.address?.district || "",
            ward: profileData.address?.ward || "",
            streetDetail: profileData.address?.streetDetail || "",
          },
        });
      } else {
        setProfile(null);
        setSelectedProfile(null);
        formEdit.resetFields();
      }
    } catch (error) {
      console.error("Lỗi khi lấy hồ sơ:", error);
      setProfile(null);
      setSelectedProfile(null);
      formEdit.resetFields();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfile();
  }, [id]);

  const renderGender = (gender) => {
    return ["Nam", "Nữ", "Khác"].includes(gender) ? gender : "Chưa cập nhật";
  };

  const handleUpdate = async (values) => {
    try {
      const dataToSend = {
        patientId: selectedProfile.patientId, // ID bệnh nhân gốc
        fullName: values.fullName?.trim(),
        phoneNumber: values.phoneNumber?.trim(),
        dateOfBirth: values.dateOfBirth
          ? values.dateOfBirth.format("YYYY-MM-DD")
          : null,
        gender: values.gender,
        email: values.email?.trim(),
        identityNumber: values.identityNumber?.trim(),
        occupation: values.occupation?.trim(),
        ethnicity: values.ethnicity?.trim(),
        insuranceNumber: values.insuranceNumber?.trim(),
        address: {
          province: values.address?.province?.trim() || "",
          district: values.address?.district?.trim() || "",
          ward: values.address?.ward?.trim() || "",
          streetDetail: values.address?.streetDetail?.trim() || "",
        },
      };

      const res = await updatePatientProfile(dataToSend);
      console.log("Update response:", res);

      if (res?.data.success === true) {
        message.success("Cập nhật thành công");
        // Lưu hồ sơ vừa cập nhật vào localStorage
        localStorage.setItem(
          "selectedProfile",
          JSON.stringify(res.data.profile)
        );

        // Reset form
        formEdit.resetFields();

        const redirectUrl = localStorage.getItem("redirectBooking") || "/";
        localStorage.removeItem("redirectBooking");
        navigate(redirectUrl);
      } else {
        message.error(res.data?.message || "Cập nhật thất bại");
      }
    } catch (err) {
      console.error("Lỗi cập nhật:", err);
      message.error("Cập nhật thất bại");
    }
  };

  return (
    <>
      <Row gutter={16} align={"center"} style={{ margin: 50 }}>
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
                CẬP NHẬT HỒ SƠ
              </div>
            }
          >
            <Form
              form={formEdit}
              onFinish={handleUpdate}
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
                      <Option value="0">Nam</Option>
                      <Option value="1">Nữ</Option>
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
                    formEdit.resetFields(); // reset dữ liệu form edit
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
                  CẬP NHẬT
                </Button>
              </div>
            </Form>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default ProfileUpdateFormPage;
