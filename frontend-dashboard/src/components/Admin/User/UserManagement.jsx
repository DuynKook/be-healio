import { useEffect, useState } from "react";
import {
  Table,
  Button,
  message,
  Input,
  Row,
  Col,
  Select,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
} from "@ant-design/icons";
import {
  fetchAllUser,
  fetchAllRole,
  searchUserByName,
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

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetchAllUser();
      if (res?.data) {
        setListUsers(res.data);
        setFilteredUsers(res.data);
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
    if (role === "ALL") {
      setFilteredUsers(listUsers);
    } else {
      const filtered = listUsers.filter((user) => user?.roleId?.roleName === role);
      setFilteredUsers(filtered);
    }
  };

useEffect(() => {
  const delayDebounce = setTimeout(async () => {
    if (!searchText.trim()) {
      setFilteredUsers(listUsers);
      return;
    }
    setLoading(true);
    try {
      const res = await searchUserByName(searchText);
      setFilteredUsers(res?.data || []);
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

  const columns = [
    {
      title: "STT",
      render: (text, record, index) => index + 1,
      width: 60,
    },
    {
      title: "Tên",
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
      title: "Ảnh đại diện",
      dataIndex: "avatar",
      render: (text) =>
        text ? (
          <img
            src={`${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${text}`}
            alt="avatar"
            style={{ width: 60, height: 60, objectFit: "cover" }}
          />
        ) : (
          "Không có"
        ),
    },
    {
      title: "Hành động",
      render: (_, record) => (
        <Button
          type="link"
          icon={<EditOutlined />}
          onClick={() => handleEdit(record)}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ fontSize: 24, fontWeight: 600 }}>Quản lý người dùng</h2>

      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
        <Input
  placeholder="Tìm theo tên hoặc email"
  value={searchText}
  onChange={(e) => setSearchText(e.target.value)}
  allowClear
  style={{ width: 250, marginRight: 12 }}
/>
          <Select
            value={selectedRole}
            onChange={handleRoleChange}
            options={[
              { label: "Tất cả", value: "ALL" },
              ...roles.map((role) => ({
                label: role,
                value: role,
              })),
            ]}
            style={{ width: 200 }}
          />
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
            Thêm người dùng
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
        selectedUser={selectedUser}
      />
    </div>
  );
};

export default UserManagement;
