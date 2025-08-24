import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  Button,
  DatePicker,
  Upload,
  Checkbox,
  message,
  InputNumber,
  Spin,
} from "antd";
import { InboxOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useWatch } from "antd/es/form/Form";
import {
  createUserByAdmin,
  updateUserByAdmin,
  fetchAllDepartment,
  fetchAllPosition,
  fetchAllRole,
} from "../../../services/admin/admin.services";

const { Option } = Select;
const { Dragger } = Upload;

const ModalCreateUser = ({ open, onCancel, onSuccess, selectedUser }) => {
  const [form] = Form.useForm();
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [positionOptions, setPositionOptions] = useState([]);
  const selectedRoleId = useWatch("roleId", form);
  const selectedRole = roles.find((role) => role._id === selectedRoleId);
  const isDoctor = selectedRole?.roleName === "BacSi";

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [roleRes, deptRes, posRes] = await Promise.all([
          fetchAllRole(),
          fetchAllDepartment(),
          fetchAllPosition(),
        ]);

        setRoles(roleRes?.data || []);

        setDepartments(deptRes?.data || []); // thêm dòng này
        setPositions(posRes?.data || []); // thêm dòng này

        setDepartmentOptions(
          (deptRes?.data || []).map((d) => ({ label: d.name, value: d._id }))
        );
        setPositionOptions(
          (posRes?.data || []).map((p) => ({ label: p.name, value: p._id }))
        );
      } catch (error) {
        message.error("Lỗi khi tải dữ liệu hệ thống");
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      fetchData();
    }
  }, [open]);

  useEffect(() => {
    // Nếu vai trò không phải bác sĩ thì xóa giá trị phòng ban và chức vụ
    if (!isDoctor) {
      form.setFieldsValue({ departmentId: null, positionId: null });
    }
  }, [isDoctor]);

  useEffect(() => {
    console.log("selectedUser:", selectedUser);
    if (
      selectedUser &&
      roles.length > 0 &&
      departmentOptions.length > 0 &&
      positionOptions.length > 0
    ) {
      form.setFieldsValue({
        fullName: selectedUser.fullName,
        username: selectedUser.username,
        email: selectedUser.email,
        phone: selectedUser.phone,
        gender: selectedUser.gender?.toString(),
        address: selectedUser.address,
        dateOfBirth: selectedUser.dateOfBirth
          ? dayjs(selectedUser.dateOfBirth, "YYYY-MM-DD")
          : null,
        roleId: selectedUser.roleId?._id || null,
        departmentId: selectedUser.departmentId?.map((dep) => dep._id),
        positionId: selectedUser.positionId?.map((pos) => pos._id),
        avatar: selectedUser.avatar,
        description: selectedUser.description || "",
        status: selectedUser.status || "active",
      });
    }
  }, [selectedUser, roles, departmentOptions, positionOptions]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      console.log("Values form:", values);

      const payload = {
        ...values,
        gender: values.gender === "true" || values.gender === true,
        dateOfBirth: values.dateOfBirth
          ? dayjs(values.dateOfBirth).format("YYYY-MM-DD")
          : null,
      };

      console.log("Payload gửi lên:", payload);

      if (selectedUser?._id) {
        await updateUserByAdmin(selectedUser._id, payload);
        message.success("Cập nhật nhân sự thành công");
      } else {
        await createUserByAdmin(payload);
        message.success("Tạo nhân sự thành công");
      }
      form.resetFields();
      onSuccess?.();
      onCancel?.();
    } catch (error) {
      console.error("Lỗi:", error);
      message.error(
        error?.response?.data?.message || error.message || "Có lỗi xảy ra"
      );
    }
  };

  return (
    <Modal
      open={open}
      title={
        <div style={{ textAlign: "center", fontSize: 22, marginBottom: 16 }}>
          {selectedUser ? "CẬP NHẬT THÔNG TIN NHÂN SỰ" : "TẠO TÀI KHOẢN NHÂN SỰ"}
        </div>
      }
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      width={800}
      footer={null}
    >
      {loading ? (
        <Spin tip="Đang tải dữ liệu..." />
      ) : (
        <Form
          form={form}
          layout="horizontal"
          labelCol={{ span: 8 }}
          wrapperCol={{ span: 16 }}
          labelAlign="left"
        >
          <Form.Item
            label="Họ tên"
            name="fullName"
            rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Tên đăng nhập"
            name="username"
            rules={[
              { required: true, message: "Vui lòng nhập username" },
              { min: 4, message: "Tên đăng nhập phải có ít nhất 4 ký tự" },
              {
                pattern: /^\S+$/,
                message: "Tên đăng nhập không được chứa khoảng trắng",
              },
            ]}
          >
            <Input />
          </Form.Item>

          {!selectedUser ? (
            <Form.Item
              label="Mật khẩu"
              name="password"
              rules={[
                { required: true, message: "Vui lòng nhập mật khẩu" },
                { min: 6, message: "Mật khẩu phải ít nhất 6 ký tự" },
              ]}
            >
              <Input.Password />
            </Form.Item>
          ) : (
            <Form.Item label="Mật khẩu">
              <Input.Password value="********" disabled />
            </Form.Item>
          )}

          <Form.Item
            label="Vai trò"
            name="roleId"
            rules={[{ required: true, message: "Chọn vai trò" }]}
          >
            <Select placeholder="Chọn vai trò">
              {roles.map((role) => (
                <Option key={role._id} value={role._id}>
                  {role.roleName}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* Chỉ hiện khi là BÁC SĨ */}
          {isDoctor && (
            <>
              <Form.Item
                name="departmentId"
                label="Chuyên khoa"
                rules={[
                  { required: true, message: "Vui lòng chọn chuyên khoa" },
                ]}
              >
                <Checkbox.Group>
                  <Row>
                    {departmentOptions.map((item) => (
                      <Col span={12} key={item.value}>
                        <Checkbox value={item.value}>{item.label}</Checkbox>
                      </Col>
                    ))}
                  </Row>
                </Checkbox.Group>
              </Form.Item>

              <Form.Item
                name="positionId"
                label="Vị trí"
                rules={[{ required: true, message: "Vui lòng chọn vị trí" }]}
              >
                <Checkbox.Group>
                  <Row>
                    {positionOptions.map((item) => (
                      <Col span={12} key={item.value}>
                        <Checkbox value={item.value}>{item.label}</Checkbox>
                      </Col>
                    ))}
                  </Row>
                </Checkbox.Group>
              </Form.Item>
            </>
          )}
          
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Vui lòng nhập email" },
              {
                type: "email",
                message: "Email không hợp lệ",
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Số điện thoại"
            name="phone"
            rules={[
              { required: true, message: "Vui lòng nhập số điện thoại" },
              {
                pattern: /^0\d{9}$/,
                message: "Số điện thoại phải có 10 chữ số và bắt đầu bằng số 0",
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="Giới tính" name="gender">
            <Select placeholder="Chọn giới tính">
              <Option value="true">Nam</Option>
              <Option value="false">Nữ</Option>
            </Select>
          </Form.Item>

          <Form.Item label="Ngày sinh" name="dateOfBirth">
            <DatePicker
              style={{ width: "100%" }}
              format="DD/MM/YYYY"
              disabledDate={(current) =>
                current && current > dayjs().endOf("day")
              }
              placeholder="Chọn ngày sinh"
            />
          </Form.Item>

          <Form.Item label="Địa chỉ" name="address">
            <Input />
          </Form.Item>

          <Form.Item
            label="Mô tả"
            name="description"
            rules={[{ max: 500, message: "Mô tả tối đa 500 ký tự" }]}
          >
            <Input.TextArea
              rows={4}
              placeholder="Nhập mô tả thêm cho nhân sự (tối đa 500 ký tự)"
            />
          </Form.Item>

          {selectedUser && (
            <Form.Item
              label="Trạng thái"
              name="status"
              rules={[{message: "Vui lòng chọn trạng thái!" }]}
            >
            <Select>
                            <Option value="active">Đang hoạt động</Option>
                            <Option value="inactive">Ẩn</Option>
                          </Select>
            </Form.Item>
          )}

          <Form.Item
            wrapperCol={{ span: 24 }}
            style={{ textAlign: "center", marginTop: 24 }}
          >
            <div style={{ display: "inline-flex", gap: "12px", minWidth: 400, }}>
              <Button
                onClick={() => {
                  form.resetFields();
                  onCancel();
                }}
                style={{ padding: "0 24px", height: 40 }}
              >
                Hủy
              </Button>

              <Button
                type="primary"
                onClick={handleSubmit}
                style={{ padding: "0 30px", height: 40 }}
              >
                {selectedUser ? "Cập nhật" : "Tạo tài khoản"}
              </Button>
            </div>
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
};

export default ModalCreateUser;
