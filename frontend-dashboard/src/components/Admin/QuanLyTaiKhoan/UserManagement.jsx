import { useEffect, useState } from "react";
import {
  Table,
  Button,
  message,
  Input,
  Row,
  Col,
  Modal,
  Tooltip,
  Tag,
  Select,
  Space,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  fetchAllUser,
  fetchAllRole,
  searchUser,
  deleteUser,
} from "../../../services/admin/admin.services";
import ModalCreateUser from "./ModalCreateUser";

const UserManagement = () => {
  const [listUsers, setListUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [searchText, setSearchText] = useState("");
  const [roles, setRoles] = useState([]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    fetchUsers();
    // fetchRoles();
  }, []);

  const sortByStatus = (users) => {
    return [...users].sort((a, b) => {
      if (a.status === b.status) return 0;
      if (a.status === "inactive") return 1; // inactive xuống cuối
      if (b.status === "inactive") return -1;
      return 0;
    });
  };

  const statusMap = {
    active: { color: "green", text: "Đang hoạt động" },
    not_created: { color: "blue", text: "Chưa tạo tài khoản" },
    inactive: { color: "red", text: "Ngưng hoạt động" },
  };
  // const roleNameMap = {
  //   Admin: "Quản trị viên",
  //   KhachHang: "Khách hàng",
  //   BacSi: "Bác sĩ",
  //   TruongKhoa: "Trưởng khoa",
  //   QuanLyNhanSu: "Quản lý nhân sự",
  //   KeToan: "Kế toán",
  //   NhanVienNhaThuoc: "Nhân viên nhà thuốc",
  //   DieuDuong: "Điều dưỡng",
  //   KyThuatVienXetNghiem: "Kỹ thuật viên xét nghiệm",
  //   KyThuatVienChanDoanHinhAnh: "Kỹ thuật viên chẩn đoán hình ảnh",
  // };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetchAllUser();
      if (res?.data) {
        const sortedByCreatedAt = [...res.data].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        const sorted = sortByStatus(sortedByCreatedAt);
        setListUsers(sorted);
        setFilteredUsers(sorted);
      }
    } catch (err) {
      message.error("Lỗi khi tải danh sách người dùng!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let data = [...listUsers];

    // lọc theo trạng thái
    if (selectedRole !== "ALL") {
      data = data.filter((user) => user.status === selectedRole);
    }

    // nếu có searchText thì ưu tiên debounce search (đoạn bạn đã có ở trên)
    if (!searchText.trim()) {
      setFilteredUsers(sortByStatus(data));
    }
  }, [selectedRole, listUsers]);

  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (!searchText.trim()) {
        setFilteredUsers(sortByStatus(listUsers));
        return;
      }
      setLoading(true);
      try {
        const res = await searchUser(searchText);
        setFilteredUsers(sortByStatus(res?.data || []));
      } catch (err) {
        message.error("Lỗi khi tìm kiếm người dùng!");
      } finally {
        setLoading(false);
      }
    }, 400); // debounce 400ms

    return () => clearTimeout(delayDebounce);
  }, [searchText, listUsers]);

  const handleCreateAccount = (record) => {
    setSelectedUser(record);
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setSelectedUser(record);
    setModalVisible(true);
  };

  // Mở modal xác nhận xóa tài khoản
  const showDeleteUserModal = (id) => {
    setDeleteId(id);
    setDeleteModalVisible(true);
  };

  // Xác nhận xóa tài khoản
  const confirmDeleteUser = async () => {
    try {
      const res = await deleteUser(deleteId);
      message.success(res.data.message || "Xóa tài khoản thành công");
      setDeleteModalVisible(false);
      setDeleteId(null);
      fetchUsers();
    } catch (err) {
      console.error(err);
      message.error(err.response?.data?.message || "Xóa tài khoản thất bại!");
    }
  };

  const columns = [
    {
      title: "STT",
      align: "center",
      render: (text, record, index) => index + 1,
      width: 60,
    },
    {
      title: "Họ tên",
      dataIndex: "fullName",
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "SĐT",
      dataIndex: "phone",
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      align: "center",
      render: (status) => {
        const { color, text } = statusMap[status] || {
          color: "gray",
          text: "Không xác định",
        };
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: "Hành động",
      align: "center",
      render: (_, record) => (
        <Space>
          {record.status === "not_created" ? (
            <Tooltip title="Tạo tài khoản cho nhân sự">
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => handleCreateAccount(record)}
              >
                Tạo tài khoản
              </Button>
            </Tooltip>
          ) : (
            <>
              <Tooltip title="Chỉnh sửa tài khoản">
                <Button
                  type="link"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                />
              </Tooltip>
              <Tooltip title="Xóa tài khoản">
                <Button
                  type="link"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => showDeleteUserModal(record._id)}
                />
              </Tooltip>
            </>
          )}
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
          QUẢN LÝ TÀI KHOẢN NGƯỜI DÙNG
        </span>
      </div>

      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Input
            placeholder="Tìm kiếm tài khoản người dùng ...."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            style={{ width: 250, marginRight: 12, height: 40 }}
          />
          <Select
            value={selectedRole}
            onChange={(value) => setSelectedRole(value)}
            style={{ width: 200, height: 40 }}
          >
            <Select.Option value="ALL">Tất cả trạng thái</Select.Option>
            <Select.Option value="active">Đang hoạt động</Select.Option>
            <Select.Option value="not_created">
              Chưa tạo tài khoản
            </Select.Option>
            <Select.Option value="inactive">Ngưng hoạt động</Select.Option>
          </Select>
        </Col>
      </Row>

      <Table
        rowKey="_id"
        dataSource={filteredUsers}
        columns={columns}
        loading={loading}
        pagination={{
          pageSize: 5,
          showSizeChanger: true,
          pageSizeOptions: [5, 10, 20, 50],
        }}
      />

      <ModalCreateUser
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onSuccess={() => {
          setModalVisible(false);
          fetchUsers();
        }}
        selectedUser={selectedUser}
      />
      <Modal
        title="Xác nhận xóa"
        open={deleteModalVisible}
        onCancel={() => setDeleteModalVisible(false)}
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <Button onClick={() => setDeleteModalVisible(false)}>Hủy</Button>
            <Button danger type="primary" onClick={confirmDeleteUser}>
              Xóa
            </Button>
          </div>
        }
      >
        <p>Bạn có chắc muốn xóa tài khoản này?</p>
      </Modal>
    </div>
  );
};

export default UserManagement;
