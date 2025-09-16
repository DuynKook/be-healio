import { Col, Row, Space, Table, Tooltip } from "antd";
import { useEffect, useState, useCallback } from "react";
import { FaEye } from "react-icons/fa";
import { useSelector } from "react-redux";
import ModalChiTietHoSoBenhAn from "./ModalChiTietHoSoBenhAn";
import SearchComponent from "components/Common/Search/SearchComponent";
import { getDanhSachBenhNhanByKhoa } from "../../../services/medicationRecord.api";

const HoSoBenhNhanByKhoa = () => {
  const [openView, setOpenView] = useState(false);
  const [dataView, setDataView] = useState([]);
  const [dataOrder, setDataOrder] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 4,
    total: 0,
  });
  const [loading, setLoading] = useState(false);

  const user = useSelector((state) => state.account.user);
  const reloadMedicalData = useSelector(
    (state) => state.global.reloadMedicalData
  );

  const fetchPatientData = useCallback(async () => {
    if (!user?.khoa) return;
    setLoading(true);

    try {
      const res = await getDanhSachBenhNhanByKhoa(user.khoa._id);
      console.log("Patient data response:", res);
      const patients = res?.data || [];

      setDataOrder(patients);
      setOriginalData(patients);
      setPagination((prev) => ({ ...prev, total: patients.length }));
    } catch (error) {
      console.error("Error fetching patient data:", error);
      setDataOrder([]);
      setPagination((prev) => ({ ...prev, total: 0 }));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchPatientData();
  }, [fetchPatientData, reloadMedicalData]);

  const handleViewDetails = (record) => {
    setDataView(record.lichKham || []);
    setOpenView(true);
  };

  /** Tìm kiếm */
  const handleSearch = (keyword) => {
    const lowerKeyword = keyword.toLowerCase();
    const filtered = originalData.filter(
      (item) =>
        item.fullName?.toLowerCase().includes(lowerKeyword) ||
        item.email?.toLowerCase().includes(lowerKeyword) ||
        item.phoneNumber?.includes(keyword)
    );
    setDataOrder(filtered);
    setPagination((prev) => ({ ...prev, total: filtered.length, current: 1 }));
  };

  const columns = [
    {
      title: "STT",
      width: 100,
      render: (_, __, index) => (
        <span>
          {index + 1 + (pagination.current - 1) * pagination.pageSize}
        </span>
      ),
    },
    {
      title: "Bệnh nhân",
      dataIndex: "fullName",
      render: (_, record) => (
        <div>
          <strong>{record.fullName}</strong> <br />
          <span>Email: {record.email}</span> <br />
          <span>SĐT: {record.phone}</span> <br />
          <span>
            Địa chỉ:{" "}
            {[
              record.address?.streetDetail,
              record.address?.ward,
              record.address?.district,
              record.address?.province,
            ]
              .filter(Boolean)
              .join(", ")}
          </span>
        </div>
      ),
    },
    {
      title: "Số lần đã khám",
      width: 200,
      render: (_, record) => {
        const completedCount = (record.lichKham || []).filter(
          (item) => item.status === "completed"
        ).length;

        return <strong>{completedCount} lần</strong>;
      },
    },

    {
      title: "Chức năng",
      key: "action",
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Xem chi tiết hồ sơ bệnh nhân" color="green">
            <FaEye
              style={{ color: "green", cursor: "pointer", fontSize: 18 }}
              onClick={() => handleViewDetails(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Row>
        <Col
          span={12}
          style={{ padding: "10px 0 30px", fontSize: 20, textAlign: "left" }}
        >
          <span style={{ fontWeight: 550, color: "#2A95BF" }}>
            DANH SÁCH HỒ SƠ BỆNH NHÂN
          </span>
        </Col>
        <Col xs={12} style={{ display: "flex", justifyContent: "center" }}>
          <div style={{ width: "800px", maxWidth: "100%" }}>
            <SearchComponent
              onSearch={handleSearch}
              placeholder="Tìm bệnh nhân theo tên, email hoặc số điện thoại"
              className="search-patient"
            />
          </div>
        </Col>
      </Row>
      <Row gutter={[20, 10]}>
        <Col xs={24} sm={12} md={24}>
          <Table
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              onChange: (page) =>
                setPagination((prev) => ({ ...prev, current: page })),
            }}
            loading={loading}
            columns={columns}
            dataSource={dataOrder}
            rowKey={(record) => record._id}
            locale={
              dataOrder.length === 0
                ? { emptyText: "Không có hồ sơ bệnh nhân phù hợp" }
                : {}
            }
          />
        </Col>
        <ModalChiTietHoSoBenhAn
          openView={openView}
          setOpenView={setOpenView}
          dataView={dataView}
          setDataView={setDataView}
        />
      </Row>
    </>
  );
};

export default HoSoBenhNhanByKhoa;
