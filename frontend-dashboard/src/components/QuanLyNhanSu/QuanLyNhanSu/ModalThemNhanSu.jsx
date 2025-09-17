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
  Checkbox,
  message,
  Spin,
} from "antd";
import dayjs from "dayjs";
import { useWatch } from "antd/es/form/Form";
import { fetchAllRole } from "../../../services/role.api";
import { fetchAllDepartments } from "../../../services/medicalSpecialty.api";
import { fetchAllPositons } from "../../../services/position.api";
import {
  createNhanSu,
  fetchListUser,
  updateNhanSu,
} from "../../../services/user.api";

const { Option } = Select;

const ModalCreateUser = ({ open, onCancel, onSuccess, selectedStaff }) => {
  const [form] = Form.useForm();
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const selectedRoleId = useWatch("roleId", form);
  const selectedRole = roles.find((r) => r._id === selectedRoleId);
  const showDoctorFields = selectedRole?.roleName === "BacSi";

  // Load dữ liệu khi mở modal
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    Promise.all([
      fetchAllRole(),
      fetchAllDepartments(),
      fetchAllPositons(),
      fetchListUser(),
    ])
      .then(([roleRes, deptRes, posRes, userRes]) => {
        setRoles(roleRes?.data || []);
        setDepartments(deptRes?.data || []);
        setPositions(posRes?.data || []);
        setUsers(userRes?.data || []);
      })
      .catch(() => message.error("Lỗi khi tải dữ liệu hệ thống"))
      .finally(() => setLoading(false));
  }, [open]);

  // Xác định role cần hiển thị chuyên khoa & vị trí
  const showDepartmentPositionFields = ["BacSi", "TruongKhoa"].includes(
    selectedRole?.roleName
  );
  // Reset department & position nếu không phải bác sĩ
  useEffect(() => {
    if (!showDepartmentPositionFields) {
      form.setFieldsValue({ departmentId: [], positionId: [] });
    }
  }, [showDepartmentPositionFields]);

  // Điền dữ liệu khi edit
  useEffect(() => {
    if (!open) return;
    if (selectedStaff && users.length > 0) {
      form.setFieldsValue({
        fullName: selectedStaff.fullName || "",
        email: selectedStaff.email || "",
        phone: selectedStaff.phone || "",
        gender:
          selectedStaff.gender !== undefined
            ? selectedStaff.gender.toString()
            : undefined,
        dateOfBirth: selectedStaff.dateOfBirth
          ? dayjs(selectedStaff.dateOfBirth)
          : null,
        address: selectedStaff.address || "",
        roleId: selectedStaff.roleId?._id || null,
        departmentId: Array.isArray(selectedStaff?.departmentId)
          ? selectedStaff.departmentId.map(d => d?._id ?? d)
          : selectedStaff?.departmentId?._id
          ? [selectedStaff.departmentId._id]
          : typeof selectedStaff?.departmentId === "string"
          ? [selectedStaff.departmentId]
          : [],
        positionId: Array.isArray(selectedStaff?.positionId)
          ? selectedStaff.positionId.map(p => p?._id ?? p)
          : selectedStaff?.positionId?._id
          ? [selectedStaff.positionId._id]
          : typeof selectedStaff?.positionId === "string"
          ? [selectedStaff.positionId]
          : [],
        description: selectedStaff.description || "",
        status: selectedStaff.status || "active",
      });
    } else {
      form.resetFields();
    }
  }, [selectedStaff, users, open, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      // Parse giới tính sang boolean
      const parsedGender =
        values.gender === "true"
          ? true
          : values.gender === "false"
          ? false
          : undefined;

      // Payload gửi backend
      const payload = {
        ...values,
        gender: parsedGender,
        dateOfBirth: values.dateOfBirth
          ? values.dateOfBirth.toDate()
          : undefined,
      };

      // Nếu tạo mới → status = not_created
      if (!selectedStaff?._id) {
        payload.status = "not_created";
      }

      if (selectedStaff?._id) {
        await updateNhanSu(selectedStaff._id, payload);
        message.success("Cập nhật nhân sự thành công");
      } else {
        await createNhanSu(payload);
        message.success("Thêm nhân sự thành công (chưa có tài khoản)");
      }

      form.resetFields();
      onSuccess?.();
      onCancel?.();
    } catch (error) {
      console.error("Lỗi khi xử lý nhân sự:", error);
      message.error(error?.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  return (
    <Modal
      open={open}
      title={
        <div style={{ textAlign: "center", fontSize: 22 }}>
          {selectedStaff ? "CẬP NHẬT NHÂN SỰ" : "THÊM NHÂN SỰ"}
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
          {/* Thông tin cơ bản */}
          <Form.Item
            label="Họ tên"
            name="fullName"
            rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
          >
            <Input />
          </Form.Item>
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

          {/* Vai trò */}
          <Form.Item
            label="Vai trò"
            name="roleId"
            rules={[{ required: true, message: "Vui lòng chọn vai trò!" }]}
          >
            <Select placeholder="Chọn vai trò">
              {roles.map((role) => (
                <Option key={role._id} value={role._id}>
                  {role.roleName}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* Chuyên khoa & vị trí cho Bác sĩ */}
          {showDepartmentPositionFields && (
            <>
              <Form.Item
                label="Chuyên khoa"
                name="departmentId"
                rules={[{ required: true }]}
              >
                <Checkbox.Group>
                  <Row>
                    {departments.map((d) => (
                      <Col span={12} key={d._id}>
                        <Checkbox value={d._id}>{d.name}</Checkbox>
                      </Col>
                    ))}
                  </Row>
                </Checkbox.Group>
              </Form.Item>
              <Form.Item
                label="Vị trí"
                name="positionId"
                rules={[{ required: true }]}
              >
                <Checkbox.Group>
                  <Row>
                    {positions.map((p) => (
                      <Col span={12} key={p._id}>
                        <Checkbox value={p._id}>{p.name}</Checkbox>
                      </Col>
                    ))}
                  </Row>
                </Checkbox.Group>
              </Form.Item>
            </>
          )}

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

          {/* Mô tả */}
          <Form.Item label="Mô tả" name="description" rules={[{ max: 500 }]}>
            <Input.TextArea
              rows={4}
              placeholder="Nhập mô tả thêm cho nhân sự"
            />
          </Form.Item>

          {/* Trạng thái chỉ hiện khi edit */}
          {selectedStaff && (
            <Form.Item label="Trạng thái" name="status">
              <Select>
                <Option value="active">Đang hoạt động</Option>
                <Option value="not_created">Chưa tạo tài khoản</Option>
                <Option value="inactive">Ngưng hoạt động</Option>
              </Select>
            </Form.Item>
          )}

          {/* Nút submit */}
          <Form.Item
            wrapperCol={{ span: 24 }}
            style={{ textAlign: "center", marginTop: 24 }}
          >
            <div style={{ display: "inline-flex", gap: 12, minWidth: 400 }}>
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
                {selectedStaff ? "Cập nhật" : "Thêm nhân sự"}
              </Button>
            </div>
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
};

export default ModalCreateUser;
