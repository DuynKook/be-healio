import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Button,
  message,
  Spin,
} from "antd";
import dayjs from "dayjs";
import { useWatch } from "antd/es/form/Form";
import {
  createUserByAdmin,
  updateUserByAdmin,
} from "../../../services/admin/admin.services";

const { Option } = Select;

const ModalCreateUser = ({ open, onCancel, onSuccess, selectedUser }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Xác định chế độ hiển thị
  const isCreatingNew = !selectedUser; // tạo nhân sự mới hoàn toàn
  const isCreatingAccount = selectedUser?.status === "not_created"; // nhân sự chưa có account
  const isUpdating = selectedUser && !isCreatingAccount; // cập nhật tài khoản có sẵn

  useEffect(() => {
    if (selectedUser) {
      form.setFieldsValue({
        fullName: selectedUser.fullName,
        username: selectedUser.username,
        status: selectedUser.status || "active",
      });
    }
  }, [selectedUser]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const payload = {
        ...values,
      };

      setLoading(true);

      if (isUpdating) {
        await updateUserByAdmin(selectedUser._id, payload);
        message.success("Cập nhật tài khoản thành công");
      } else {
        // tạo mới hoặc tạo account cho nhân sự chưa có
        if (isCreatingAccount) {
          payload.userId = selectedUser._id; // backend cần userId khi tạo account cho nhân sự
        }
        await createUserByAdmin(payload);
        message.success("Tạo tài khoản thành công");
      }

      form.resetFields();
      onSuccess?.();
      onCancel?.();
    } catch (error) {
      console.error("Lỗi:", error);
      message.error(
        error?.response?.data?.message || error.message || "Có lỗi xảy ra"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      title={
        <div style={{ textAlign: "center", fontSize: 22, marginBottom: 16 }}>
          {isUpdating
            ? "CẬP NHẬT THÔNG TIN TÀI KHOẢN"
            : isCreatingAccount
            ? "TẠO TÀI KHOẢN CHO NHÂN SỰ"
            : "TẠO TÀI KHOẢN"}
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
        <Spin tip="Đang xử lý..." />
      ) : (
        <Form
          form={form}
          layout="horizontal"
          labelCol={{ span: 8 }}
          wrapperCol={{ span: 16 }}
          labelAlign="left"
        >
          {/* luôn có họ tên */}
          <Form.Item
            label="Họ tên"
            name="fullName"
            rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
          >
            <Input disabled={isCreatingAccount} />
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

          {/* Mật khẩu: chỉ nhập khi tạo mới hoặc tạo account */}
          {(isCreatingNew || isCreatingAccount) ? (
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

          {/* Trạng thái: chỉ hiển thị khi cập nhật */}
          {isUpdating && (
            <Form.Item
              label="Trạng thái"
              name="status"
              rules={[{ message: "Vui lòng chọn trạng thái!" }]}
            >
              <Select>
                <Option value="active">Đang hoạt động</Option>
                <Option value="inactive">Ngưng hoạt động</Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item
            wrapperCol={{ span: 24 }}
            style={{ textAlign: "center", marginTop: 24 }}
          >
            <div style={{ display: "inline-flex", gap: "12px", minWidth: 400 }}>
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
                {isUpdating ? "Cập nhật" : "Tạo tài khoản"}
              </Button>
            </div>
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
};

export default ModalCreateUser;
