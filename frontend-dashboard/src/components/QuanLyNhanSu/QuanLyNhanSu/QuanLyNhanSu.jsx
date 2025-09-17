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

import ModalCreateUser from "./ModalThemNhanSu";
import {
  fetchListUser,
  searchUser,
  updateNhanSuStatus,
} from "../../../services/user.api";
import { fetchAllRole } from "../../../services/role.api";

const QuanLyNhanSu = () => {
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
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const sortByStatus = (users) => {
    return [...users].sort((a, b) => {
      if (a.status === b.status) return 0;
      if (a.status === "inactive") return 1; // inactive xuống cuối
      if (b.status === "inactive") return -1;
      return 0;
    });
  };

  const roleNameMap = {
    Admin: "Quản trị viên",
    KhachHang: "Khách hàng",
    BacSi: "Bác sĩ",
    TruongKhoa: "Trưởng khoa",
    QuanLyNhanSu: "Quản lý nhân sự",
    KeToan: "Kế toán",
    NhanVienNhaThuoc: "Nhân viên nhà thuốc",
    DieuDuong: "Điều dưỡng",
    KyThuatVienXetNghiem: "Kỹ thuật viên xét nghiệm",
    KyThuatVienChanDoanHinhAnh: "Kỹ thuật viên chẩn đoán hình ảnh",
  };

  const statusMap = {
    active: { color: "green", text: "Đang hoạt động" },
    not_created: { color: "blue", text: "Chưa tạo tài khoản" },
    inactive: { color: "red", text: "Ngưng hoạt động" },
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetchListUser();
      if (res?.data) {
        // Bỏ user KHÁCH HÀNG, chỉ lấy user có role khác
        const usersWithRole = res.data.filter(
          (user) => user.roleId && user.roleId.roleName !== "KHACHHANG"
        );

        const sortedByCreatedAt = [...usersWithRole].sort(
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


  const fetchRoles = async () => {
    try {
      const res = await fetchAllRole();
      if (res?.data) {
        const roleNames = res.data.map((r) => r.roleName);
        setRoles(roleNames);
      }
    } catch (err) {
      message.error("Lỗi khi tải vai trò!");
    }
  };

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    let filtered = listUsers;
    if (role !== "ALL") {
      filtered = listUsers.filter(
        (user) => roleNameMap[user?.roleId?.roleName] === role
      );
    }
    setFilteredUsers(sortByStatus(filtered));
  };

  const filterUsers = (role, status) => {
  let filtered = listUsers;

  if (role !== "ALL") {
    filtered = filtered.filter(
      (user) => roleNameMap[user?.roleId?.roleName] === role
    );
  }

  if (status !== "ALL") {
    filtered = filtered.filter((user) => user.status === status);
  }

  setFilteredUsers(sortByStatus(filtered));
};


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

  const handleEdit = (record) => {
    setSelectedUser(record);
    setModalVisible(true);
  };

  // Mở modal xác nhận xóa nhân sự
  const showDeleteUserModal = (id) => {
    setDeleteId(id);
    setDeleteModalVisible(true);
  };

  // Xác nhận xóa nhân sự
  const confirmDeleteUser = async () => {
    try {
      const res = await updateNhanSuStatus(deleteId);
      message.success(res.data.message || "Xóa nhân sự thành công");
      setDeleteModalVisible(false);
      setDeleteId(null);
      fetchUsers();
    } catch (err) {
      console.error(err);
      message.error(err.response?.data?.message || "Xóa nhân sự thất bại!");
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
    // {
    //   title: "Ảnh đại diện",
    //   align: "center",
    //   dataIndex: "avatar",
    //   render: (text) =>
    //     text ? (
    //       <img
    //         src={`${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${text}`}
    //         alt="avatar"
    //         style={{ width: 60, height: 60, objectFit: "cover" }}
    //       />
    //     ) : (
    //       "Không có"
    //     ),
    // },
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
          <Tooltip title="Chỉnh sửa nhân sự">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Xóa nhân sự">
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => showDeleteUserModal(record._id)}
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
          QUẢN LÝ NHÂN SỰ
        </span>
      </div>

      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
        <Space size={12}>
          <Input
            placeholder="Tìm kiếm nhân sự ...."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            style={{ width: 250, height: 40 }}
          />
          <Select
            value={selectedRole}
            onChange={handleRoleChange}
            options={[
              { label: "Tất cả vai trò", value: "ALL" },
              ...Object.entries(roleNameMap).map(([key, label]) => ({
                label,
                value: label,
              })),
            ]}
            style={{ width: 200, height: 40 }}
          />
          <Select
            value={selectedStatus}
            onChange={(value) => {
              setSelectedStatus(value);
              filterUsers(selectedRole, value);
            }}
            options={[
              { label: "Tất cả trạng thái", value: "ALL" },
              { label: "Đang hoạt động", value: "active" },
              { label: "Chưa tạo tài khoản", value: "not_created" },
              { label: "Ngưng hoạt động", value: "inactive" },
            ]}
            style={{ width: 200, height: 40 }}
          />
        </Space>
      </Col>
      <Col>
        <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setSelectedUser(null);
              setModalVisible(true);
            }}
          >
            Thêm nhân sự
          </Button>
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
        selectedStaff={selectedUser}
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
        <p>Bạn có chắc muốn xóa nhân sự này?</p>
      </Modal>
    </div>
  );
};

export default QuanLyNhanSu;
