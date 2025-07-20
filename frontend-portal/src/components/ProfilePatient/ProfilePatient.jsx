import {
  UserOutlined,
  PlusOutlined,
  CalendarOutlined,
  PhoneOutlined,
  ManOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  EditOutlined,
  DeleteOutlined,
  InfoCircleOutlined
} from "@ant-design/icons";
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
  message,
  DatePicker,
  notification,
  Descriptions,
} from "antd";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  getPatientProfileById,
  updatePatientProfile,
} from "../../services/patient/patient.services";

const { Option } = Select;

const getGioiTinhText = (val) => {
  switch (parseInt(val)) {
    case 0: return "Nữ";
    case 1: return "Nam";
    case 2: return "Khác";
    default: return "Chưa cập nhật";
  }
};

const ProfilePatient = () => {
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();
  const acc = useSelector((state) => state.account.user);
console.log(acc);
  const getProfile = async () => {
    if (!acc?._id) return;
    setLoading(true);
    try {
      const res = await getPatientProfileById(acc._id);
      console.log(res);
      if (res?.data) {
        setProfile(res.data);
      } else {
        setProfile(null);
      }
    } catch (error) {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfile();
  }, [acc?._id]);

  const handleEdit = async (values) => {
    const dataToSend = {
      patientId: acc._id,
      fullName: values.hoTenBenhNhan,
      dateOfBirth: values.ngaySinh
        ? dayjs(values.ngaySinh).format("YYYY-MM-DD")
        : null,
      gender: parseInt(values.gioiTinh),
      occupation: values.ngheNghiep,
      indentityNumber: values.CCCD,
      email: profile?.email,
      ethnicity: profile?.ethnicity,
      address: values.diaChi,
    };

    try {
      const res = await updatePatientProfile(dataToSend);
      if (res.data?.success) {
        message.success("Cập nhật hồ sơ thành công");
        await getProfile();
        setIsEditModalVisible(false);
      } else {
        message.error("Cập nhật thất bại");
      }
    } catch (error) {
      console.error("Lỗi khi cập nhật hồ sơ:", error);
      message.error("Cập nhật thất bại");
    }
  };

  const showEditModal = () => {
    if (!profile) return;
    form.setFieldsValue({
      hoTenBenhNhan: profile.fullName || "",
      ngaySinh: profile.dateOfBirth ? dayjs(profile.dateOfBirth) : null,
      gioiTinh:
        profile.gender !== undefined ? profile.gender.toString() : undefined,
      ngheNghiep: profile.occupation || "",
      CCCD: profile.indentityNumber || "",
      diaChi: profile.address || "",
    });
    setIsEditModalVisible(true);
  };

  return (
    <Spin spinning={loading}>
      <div style={{ padding: 20 }}>
        <h2>Hồ sơ bệnh nhân</h2>
        {profile ? (
          <>
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Họ tên bệnh nhân">
                {profile.fullName || "Chưa cập nhật"}
              </Descriptions.Item>
              <Descriptions.Item label="Ngày sinh">
                {profile.dateOfBirth
                  ? dayjs(profile.dateOfBirth).format("DD/MM/YYYY")
                  : "Chưa cập nhật"}
              </Descriptions.Item>
              <Descriptions.Item label="Giới tính">
                {getGioiTinhText(profile.gender)}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {profile.email || "Chưa cập nhật"}
              </Descriptions.Item>
              <Descriptions.Item label="Nghề nghiệp">
                {profile.occupation || "Chưa cập nhật"}
              </Descriptions.Item>
              <Descriptions.Item label="Số CCCD">
                {profile.indentityNumber || "Chưa cập nhật"}
              </Descriptions.Item>
              <Descriptions.Item label="Dân tộc">
                {profile.ethnicity || "Chưa cập nhật"}
              </Descriptions.Item>
              <Descriptions.Item label="Địa chỉ">
                {profile.address || "Chưa cập nhật"}
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 20 }}>
              <Button type="primary" onClick={showEditModal}>
                Chỉnh sửa hồ sơ
              </Button>
            </div>
          </>
        ) : (
          <Empty description="Không tìm thấy hồ sơ bệnh nhân." />
        )}
      </div>

      <Modal
        title="Chỉnh sửa hồ sơ bệnh nhân"
        open={isEditModalVisible}
        onCancel={() => setIsEditModalVisible(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
        destroyOnClose
      >
        <Form
          layout="vertical"
          form={form}
          onFinish={handleEdit}
          initialValues={{ gioiTinh: "1" }}
        >
          <Form.Item
            label="Họ tên bệnh nhân"
            name="hoTenBenhNhan"
            rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Ngày sinh"
            name="ngaySinh"
            rules={[{ required: true, message: "Vui lòng chọn ngày sinh" }]}
          >
            <DatePicker format="DD/MM/YYYY" />
          </Form.Item>

          <Form.Item
            label="Giới tính"
            name="gioiTinh"
            rules={[{ required: true, message: "Vui lòng chọn giới tính" }]}
          >
            <Select>
              <Option value="1">Nam</Option>
              <Option value="0">Nữ</Option>
              <Option value="2">Khác</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Nghề nghiệp"
            name="ngheNghiep"
            rules={[{ required: true, message: "Vui lòng nhập nghề nghiệp" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Số CCCD"
            name="CCCD"
            rules={[{ required: true, message: "Vui lòng nhập CCCD" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Địa chỉ"
            name="diaChi"
            rules={[{ required: true, message: "Vui lòng nhập địa chỉ" }]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Spin>
  );
};

export default ProfilePatient;
