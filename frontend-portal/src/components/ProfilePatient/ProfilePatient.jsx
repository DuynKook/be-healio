import { Link } from "react-router-dom";
import dayjs from "dayjs";
import {
  Row,
  Col,
  Button,
  Card,
  Modal,
  Spin,
  Empty,
  Form,
  Input,
  Select,
  Typography,
  List,
  Avatar,
  message,
  DatePicker,
} from "antd";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  updatePatientProfile,
  createPatientProfile,
  fetchPatientProfiles,
} from "../../services/patient/patient.services";
import "./ProfilePatient.css";

const { Option } = Select;
const { Text } = Typography;

const ProfilePatient = () => {
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [profile, setProfile] = useState([]);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formAdd] = Form.useForm();
  const [formEdit] = Form.useForm();
  const [isAddMode, setIsAddMode] = useState(false);
  const acc = useSelector((state) => state.account.user);
  console.log("Account data:", acc);

  const getProfile = async () => {
    if (!acc?._id) return;
    console.log("acc._id:", acc._id);

    setLoading(true);
    try {
      const res = await fetchPatientProfiles(acc._id);
      console.log("Full API response:", res);

      // Nếu backend trả trực tiếp mảng:
      const profiles = Array.isArray(res.data) ? res.data : [];
      console.log("Profile data:", profiles);

      if (profiles.length > 0) {
        setProfile(profiles);
        setSelectedProfile(profiles[0]);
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

  const renderGender = (value) => {
    // Nếu backend trả về boolean
    if (value === false) return "Nam";
    if (value === true) return "Nữ";

    return "Khác";
  };

  const showEditModal = () => {
    if (!selectedProfile) return;
    console.log("insuranceNumber:", selectedProfile.insuranceNumber);
    formEdit.setFieldsValue({
      fullName: selectedProfile.fullName || "",
      phoneNumber: selectedProfile.phoneNumber || "",
      dateOfBirth: selectedProfile.dateOfBirth
        ? dayjs(selectedProfile.dateOfBirth)
        : null,
      gender: selectedProfile.gender === true ? "1" : "0",
      email: selectedProfile.email || "",
      identityNumber: selectedProfile.identityNumber || "",
      occupation: selectedProfile.occupation || "",
      ethnicity: selectedProfile.ethnicity || "",
      insuranceNumber: selectedProfile.insuranceNumber || "",
      address: {
        province: selectedProfile.address?.province || "",
        district: selectedProfile.address?.district || "",
        ward: selectedProfile.address?.ward || "",
        streetDetail: selectedProfile.address?.streetDetail || "",
      },
    });
    setIsEditModalVisible(true);
  };

  const handleUpdate = async (values) => {
    try {
      const dataToSend = {
        patientId: selectedProfile.patientId, // đảm bảo backend nhận đúng ID
        fullName: values.fullName?.trim(),
        dateOfBirth: values.dateOfBirth
          ? values.dateOfBirth.format("YYYY-MM-DD")
          : null,
        phoneNumber: values.phoneNumber?.trim(),
        gender: values.gender === "1" ? true : false,
        occupation: values.occupation?.trim(),
        identityNumber: values.identityNumber?.trim(),
        email: values.email?.trim(),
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

      if (res.data?.success || res.status === 200) {
        message.success("Cập nhật thành công");
        await getProfile(); // load lại dữ liệu mới
        setIsEditModalVisible(false); // đóng modal
      } else {
        message.error(res.data?.message || "Cập nhật thất bại");
      }
    } catch (err) {
      console.error("Lỗi cập nhật:", err);
      message.error("Cập nhật thất bại");
    }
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
        formAdd.resetFields();
        setIsAddMode(false);
        getProfile();
      } else {
        message.error(res?.data?.message || "Thêm hồ sơ thất bại");
      }
    } catch (error) {
      console.error("Lỗi khi thêm hồ sơ:", error);
      message.error("Thêm hồ sơ thất bại");
    }
  };

  const confirmDelete = () => {
    Modal.confirm({
      title: "Bạn chắc chắn muốn hủy hồ sơ này?",
      content: "Thao tác này không thể hoàn tác.",
      okText: "Xác nhận",
      okType: "danger",
      cancelText: "Hủy",
      onOk() {
        message.success("Hủy hồ sơ thành công (giả lập)");
      },
    });
  };

  useEffect(() => {
    if (isAddMode) {
      formAdd.resetFields();
    }
  }, [isAddMode]);
  return (
    <>
      <Row gutter={16}>
        {/* Danh sách hồ sơ */}
        <Col span={8}>
          <Card title="Danh sách hồ sơ">
            <List
              itemLayout="horizontal"
              dataSource={profile}
              renderItem={(item) => (
                <List.Item
                  onClick={() => {
                    setSelectedProfile(item);
                    setIsAddMode(false);
                  }}
                  style={{
                    backgroundColor:
                      selectedProfile?._id === item._id ? "#e6f7ff" : undefined,
                    cursor: "pointer",
                    padding: 10,
                  }}
                >
                  <List.Item.Meta
                    avatar={<Avatar src={`/uploads/${item.image || ""}`} />}
                    title={item.fullName}
                    description={`SĐT: ${item.phoneNumber}`}
                  />
                </List.Item>
              )}
              locale={{
                emptyText: (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="Chưa có hồ sơ"
                    className="custom-empty"
                  />
                ),
              }}
            />
            <div style={{ textAlign: "center", marginTop: 12 }}>
              <Button
                className="custom-button"
                onClick={() => {
                  setIsAddMode(true);
                  setSelectedProfile(null);
                }}
              >
                Thêm hồ sơ
              </Button>
            </div>
          </Card>
        </Col>

        {/* Chi tiết hồ sơ */}
        <Col span={16}>
          {isAddMode && (
            <Card title="Thêm hồ sơ">
              <Form
                form={formAdd}
                onFinish={handleCreate}
                layout="horizontal"
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
                style={{ padding: 20 }}
              >
                <Form.Item
                  label="Họ tên"
                  name="fullName"
                  rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
                  hasFeedback
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  label="Số điện thoại"
                  name="phoneNumber"
                  rules={[
                    { required: true, message: "Vui lòng nhập số điện thoại" },
                    {
                      pattern: /^0\d{9}$/,
                      message:
                        "Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0)",
                    },
                  ]}
                  hasFeedback
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  label="Ngày sinh"
                  name="dateOfBirth"
                  rules={[
                    { required: true, message: "Vui lòng chọn ngày sinh!" },
                    () => ({
                      validator(_, value) {
                        if (!value || value.isBefore(dayjs(), "day")) {
                          return Promise.resolve();
                        }
                        return Promise.reject("Ngày sinh không hợp lệ!");
                      },
                    }),
                  ]}
                  hasFeedback
                >
                  <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
                </Form.Item>
                <Form.Item
                  label="Giới tính"
                  name="gender"
                  rules={[
                    { required: true, message: "Vui lòng chọn giới tính" },
                  ]}
                  hasFeedback
                >
                  <Select placeholder="Chọn giới tính">
                    <Select.Option value="0">Nam</Select.Option>
                    <Select.Option value="1">Nữ</Select.Option>
                    <Select.Option value="2">Khác</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item
                  label="Email"
                  name="email"
                  rules={[
                    { required: true, message: "Vui lòng nhập email!" },
                    { type: "email", message: "Email không hợp lệ!" },
                  ]}
                  hasFeedback
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  label="CCCD/CMND"
                  name="identityNumber"
                  rules={[
                    { required: true, message: "Vui lòng nhập CCCD/CMND" },
                    {
                      pattern: /^\d{9,12}$/,
                      message: "CCCD/CMND phải từ 9 đến 12 chữ số",
                    },
                  ]}
                  hasFeedback
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  label="Bảo hiểm y tế"
                  name="insuranceNumber"
                  rules={[{ required: false }]}
                  hasFeedback
                >
                  <Input />
                </Form.Item>
                {/* Nghề nghiệp */}
                <Form.Item
                  label="Nghề nghiệp"
                  name="occupation"
                  rules={[
                    { required: true, message: "Vui lòng nhập nghề nghiệp" },
                  ]}
                  hasFeedback
                >
                  <Input />
                </Form.Item>

                {/* Dân tộc */}
                <Form.Item
                  label="Dân tộc"
                  name="ethnicity"
                  rules={[{ required: true, message: "Vui lòng nhập dân tộc" }]}
                  hasFeedback
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  label="Tỉnh/Thành phố"
                  name={["address", "province"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập tỉnh/thành phố" },
                  ]}
                  hasFeedback
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  label="Quận/Huyện"
                  name={["address", "district"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập quận/huyện" },
                  ]}
                  hasFeedback
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  label="Phường/Xã"
                  name={["address", "ward"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập phường/xã" },
                  ]}
                  hasFeedback
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  label="Chi tiết"
                  name={["address", "streetDetail"]}
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng nhập địa chỉ chi tiết",
                    },
                  ]}
                  hasFeedback
                >
                  <Input />
                </Form.Item>

                <Form.Item wrapperCol={{ offset: 6 }}>
                  <Row gutter={10}>
                    <Col>
                      <Button type="primary" htmlType="submit">
                        Lưu hồ sơ
                      </Button>
                    </Col>
                    <Col>
                      <Button
                        onClick={() => {
                          setIsAddMode(false);
                          formAdd.resetFields();
                        }}
                      >
                        Hủy
                      </Button>
                    </Col>
                  </Row>
                </Form.Item>
              </Form>
            </Card>
          )}
          {!isAddMode && selectedProfile && (
            <Card title="Chi tiết hồ sơ">
              {selectedProfile ? (
                <div style={{ padding: 20 }}>
                  <Row gutter={[0, 16]}>
                    <Col span={8}>
                      <b>Họ tên:</b>
                    </Col>
                    <Col span={16}>
                      <Text strong>{selectedProfile.fullName}</Text>
                    </Col>

                    <Col span={8}>
                      <b>Số điện thoại:</b>
                    </Col>
                    <Col span={16}>
                      <Text strong>{selectedProfile.phoneNumber}</Text>
                    </Col>

                    <Col span={8}>
                      <b>Ngày sinh:</b>
                    </Col>
                    <Col span={16}>
                      <Text strong>
                        {selectedProfile.dateOfBirth
                          ? new Date(
                              selectedProfile.dateOfBirth
                            ).toLocaleDateString("vi-VN")
                          : "Chưa cập nhật"}
                      </Text>
                    </Col>

                    <Col span={8}>
                      <b>Giới tính:</b>
                    </Col>
                    <Col span={16}>
                      <Text strong>{renderGender(selectedProfile.gender)}</Text>
                    </Col>

                    <Col span={8}>
                      <b>Email:</b>
                    </Col>
                    <Col span={16}>
                      <Text strong>{selectedProfile.email}</Text>
                    </Col>

                    <Col span={8}>
                      <b>Mã CCCD:</b>
                    </Col>
                    <Col span={16}>
                      <Text strong>{selectedProfile.identityNumber}</Text>
                    </Col>

                    <Col span={8}>
                      <b>Mã BHYT:</b>
                    </Col>
                    <Col span={16}>
                      <Text strong>
                        {selectedProfile.insuranceNumber || "Chưa cập nhật"}
                      </Text>
                    </Col>

                    <Col span={8}>
                      <b>Nghề nghiệp:</b>
                    </Col>
                    <Col span={16}>
                      <Text strong>{selectedProfile.occupation}</Text>
                    </Col>

                    <Col span={8}>
                      <b>Dân tộc:</b>
                    </Col>
                    <Col span={16}>
                      <Text strong>{selectedProfile.ethnicity}</Text>
                    </Col>

                    <Col span={8}>
                      <b>Địa chỉ:</b>
                    </Col>
                    <Col span={16}>
                      <Text strong>
                        {`${selectedProfile?.address?.streetDetail || ""}, ${
                          selectedProfile?.address?.ward || ""
                        }, ${selectedProfile?.address?.district || ""}, ${
                          selectedProfile?.address?.province || ""
                        }`}
                      </Text>
                    </Col>
                  </Row>

                  <Row justify="end" style={{ marginTop: 24 }}>
                    <Col style={{ display: "flex", gap: 10 }}>
                      <Button type="primary" onClick={showEditModal}>
                        Cập nhật
                      </Button>
                      <Button danger onClick={confirmDelete}>
                        Hủy hồ sơ
                      </Button>
                    </Col>
                  </Row>
                </div>
              ) : (
                <p>Vui lòng chọn một hồ sơ bên trái để xem chi tiết.</p>
              )}
            </Card>
          )}
          {!isAddMode && !selectedProfile && (
            <Card>
              <p>Vui lòng chọn một hồ sơ hoặc nhấn "Thêm hồ sơ".</p>
            </Card>
          )}
        </Col>
      </Row>

      {/* Modal cập nhật */}
      <Modal
        title={
          <div style={{ textAlign: "center", fontSize: "20px" }}>
            CẬP NHẬT HỒ SƠ
          </div>
        }
        open={isEditModalVisible}
        onCancel={() => setIsEditModalVisible(false)}
        width={600}
        footer={
          <Row justify="center" gutter={10}>
            <Col>
              <Button type="primary" onClick={() => formEdit.submit()}>
                Cập nhật
              </Button>
            </Col>
            <Col>
              <Button onClick={() => setIsEditModalVisible(false)}>Hủy</Button>
            </Col>
          </Row>
        }
      >
        <Form
          form={formEdit}
          onFinish={handleUpdate}
          layout="horizontal"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
        >
          <Form.Item label="Họ tên" name="fullName" hasFeedback>
            <Input />
          </Form.Item>

          <Form.Item label="Số điện thoại" name="phoneNumber" hasFeedback>
            <Input />
          </Form.Item>

          <Form.Item label="Ngày sinh" name="dateOfBirth" hasFeedback>
            <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item label="Giới tính" name="gender" hasFeedback>
            <Select>
              <Option value="0">Nam</Option>
              <Option value="1">Nữ</Option>
              <Option value="2">Khác</Option>
            </Select>
          </Form.Item>

          <Form.Item label="Email" name="email" hasFeedback>
            <Input />
          </Form.Item>

          <Form.Item label="Mã CCCD" name="identityNumber" hasFeedback>
            <Input />
          </Form.Item>

          <Form.Item label="Bảo hiểm YT" name="insuranceNumber" hasFeedback>
            <Input />
          </Form.Item>

          <Form.Item label="Nghề nghiệp" name="occupation" hasFeedback>
            <Input />
          </Form.Item>

          <Form.Item label="Dân tộc" name="ethnicity" hasFeedback>
            <Input />
          </Form.Item>
          <Form.Item
            label="Tỉnh/Thành phố"
            name={["address", "province"]}
            hasFeedback
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Quận/Huyện"
            name={["address", "district"]}
            hasFeedback
          >
            <Input />
          </Form.Item>

          <Form.Item label="Phường/Xã" name={["address", "ward"]} hasFeedback>
            <Input />
          </Form.Item>

          <Form.Item
            label="Chi tiết"
            name={["address", "streetDetail"]}
            hasFeedback
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default ProfilePatient;
