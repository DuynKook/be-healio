import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  message,
  Space,
  Row,
  Col,
  Tag,
  Select,
  Tooltip,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import {
  createRoles,
  deleteRoles,
  fetchAllRole,
  updateRoles,
  searchRoles,
} from "../../../services/role.api";

const { Option } = Select;

const RoleManagement = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const loadRoles = async () => {
    setLoading(true);
    try {
      const res = await fetchAllRole();
      if (res?.data) {
        let data = [...res.data];

        // nếu có filter trạng thái thì lọc
        if (statusFilter && statusFilter !== "ALL") {
          data = data.filter((r) => r.status === statusFilter);
        }

        const sorted = data.sort((a, b) => {
          if (a.status !== b.status) return a.status === "active" ? -1 : 1;
          return a.roleName.localeCompare(b.roleName);
        });
        setRoles(sorted);
      }
    } catch {
      message.error("Lỗi tải danh sách vai trò");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  useEffect(() => {
    if (selected) {
      form.setFieldsValue({
        roleName: selected.roleName,
        description: selected.description,
        status: selected.status,
      });
    }
  }, [selected, form]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      const fetchData = async () => {
        try {
          if (!searchText) {
            await loadRoles();
            return;
          }

          const res = await searchRoles(searchText);
          if (res?.data && Array.isArray(res.data)) {
            let filtered = [...res.data];

            if (statusFilter && statusFilter !== "ALL") {
              filtered = filtered.filter((r) => r.status === statusFilter);
            }

            const sorted = filtered.sort((a, b) => {
              if (a.status !== b.status) return a.status === "active" ? -1 : 1;
              return a.roleName.localeCompare(b.roleName);
            });

            setRoles(sorted);
          } else {
            setRoles([]);
          }
        } catch (err) {
          console.error(err);
          message.error("Lỗi khi tìm kiếm vai trò");
        }
      };
      fetchData();
    }, 500);

    return () => clearTimeout(delayDebounce);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText, statusFilter]);

  const handleFinish = async (values) => {
    try {
      const payload = {
        roleName: values.roleName,
        description: values.description,
        status: values.status || selected?.status || "active",
      };

      if (selected) {
        await updateRoles(selected._id, payload);
        message.success("Cập nhật vai trò thành công");
        loadRoles(); // vẫn load lại toàn bộ để đồng bộ
      } else {
        const res = await createRoles(payload);
        if (res?.data) {
          message.success("Thêm vai trò thành công");
          // Chèn role mới vào đầu danh sách hiện tại
          setRoles((prev) => [res.data, ...prev]);
        } else {
          message.warning("Thêm vai trò không thành công!");
        }
      }

      setModalVisible(false);
      form.resetFields();
      setSelected(null);
    } catch (err) {
      console.error(err);
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleEdit = (record) => {
    setSelected(record);
    setModalVisible(true);
    form.setFieldsValue({
      roleName: record.roleName,
      description: record.description,
      status: record.status,
    });
  };

  const showDeleteModal = (id) => {
    setDeleteId(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    try {
      const res = await deleteRoles(deleteId);
      if (res?.message) {
        message.success("Xóa vai trò thành công");
        setDeleteModalVisible(false);
        setDeleteId(null);
        loadRoles();
      } else {
        message.error("Xóa thất bại!");
      }
    } catch (err) {
      console.error(err);
      message.error(err.response?.data?.message || "Xóa thất bại!");
    }
  };

  const columns = [
    { title: "STT", render: (_, __, index) => index + 1, width: 60 },
    { title: "Tên vai trò", dataIndex: "roleName" },
    {
      title: "Mô tả",
      dataIndex: "description",
      ellipsis: true,
      width: 350,
      render: (text) => (
        <div
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 5,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            maxWidth: 300,
          }}
          dangerouslySetInnerHTML={{ __html: text }}
        />
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      align: "center",
      render: (status) => {
        const isactive = status === "active" || status === 1;
        return (
          <Tag color={isactive ? "green" : "red"}>
            {isactive ? "Đang hoạt động" : "Ngưng hoạt động"}
          </Tag>
        );
      },
    },
    {
      title: "Hành động",
      align: "center",
      render: (_, record) => (
        <Space>
          <Tooltip title="Chỉnh sửa vai trò">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Xóa vai trò">
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => showDeleteModal(record._id)}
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
          QUẢN LÝ VAI TRÒ
        </span>
      </div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Space size={12}>
            <Input
              placeholder="Tìm kiếm vai trò ...."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
              style={{ width: 250, height: 40 }}
            />
            <Select
              placeholder="Lọc theo trạng thái"
              value={statusFilter}
              onChange={(value) => setStatusFilter(value || "ALL")}
              allowClear
              style={{ width: 180, height: 40 }}
            >
              <Select.Option value="ALL">Tất cả trạng thái</Select.Option>
              <Select.Option value="active">Đang hoạt động</Select.Option>
              <Select.Option value="inactive">Ngưng hoạt động</Select.Option>
            </Select>
          </Space>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setModalVisible(true);
              form.resetFields();
              setSelected(null);
            }}
          >
            Thêm vai trò
          </Button>
        </Col>
      </Row>

      <Table
        dataSource={roles}
        columns={columns}
        loading={loading}
        rowKey="_id"
        pagination={{ pageSize: 5 }}
      />

      <Modal
        title={
          <div style={{ textAlign: "center", fontSize: 20, fontWeight: 600 }}>
            {selected ? "CẬP NHẬT VAI TRÒ" : "THÊM VAI TRÒ"}
          </div>
        }
        open={modalVisible}
        footer={null}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
          setSelected(null);
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item
            name="roleName"
            label="Tên vai trò"
            rules={[{ required: true, message: "Nhập tên vai trò" }]}
          >
            <Input placeholder="Nhập tên vai trò..." />
          </Form.Item>

          <Form.Item
            label="Mô tả"
            name="description"
            rules={[{ required: true, message: "Vui lòng nhập mô tả!" }]}
          >
            <CKEditor
              editor={ClassicEditor}
              data={form.getFieldValue("description") || ""}
              onChange={(event, editor) => {
                const data = editor.getData();
                form.setFieldsValue({ description: data });
              }}
              config={{
                placeholder: "Nhập mô tả vai trò...",
              }}
            />
          </Form.Item>

          {selected && (
            <Form.Item
              label="Trạng thái"
              name="status"
              rules={[{ required: true, message: "Vui lòng chọn trạng thái!" }]}
            >
              <Select>
                <Option value="active">Đang hoạt động</Option>
                <Option value="inactive">Ngưng hoạt động</Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div
                style={{
                  display: "flex",
                  gap: 20,
                  minWidth: 400,
                  justifyContent: "space-between",
                }}
              >
                <Button type="primary" htmlType="submit">
                  {selected ? "Cập nhật" : "Thêm vai trò"}
                </Button>
                <Button onClick={() => setModalVisible(false)}>Hủy</Button>
              </div>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Xác nhận xóa"
        open={deleteModalVisible}
        onCancel={() => setDeleteModalVisible(false)}
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <Button onClick={() => setDeleteModalVisible(false)}>Hủy</Button>
            <Button danger type="primary" onClick={confirmDelete}>
              Xóa
            </Button>
          </div>
        }
      >
        <p>Bạn có chắc muốn xóa vai trò này?</p>
      </Modal>
    </div>
  );
};

export default RoleManagement;
