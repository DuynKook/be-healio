import { Col, Row, Space, Table, Tooltip } from "antd";
import { useEffect, useState, useCallback } from "react";
import { FaEye } from "react-icons/fa";
import { useSelector } from "react-redux";
import ModalPatientProfile from "./ModalPatientProfile";
import SearchComponent from "components/Common/Search/SearchComponent";
import { fetchMedicalExaminationsByDoctor } from "services/medicationRecord.api";
import { fetchPatientProfilesByID } from "services/patientProfile.api";

const PatientProfile = () => {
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

  /** Gọi API lấy danh sách hồ sơ bệnh nhân đã khám */
  const fetchPatientData = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);

    try {
      // 1. Lấy danh sách phiếu khám theo bác sĩ
      const res = await fetchMedicalExaminationsByDoctor(user._id);
      const completedExams = (res?.data || []).filter(
        (exam) => exam.status === "completed"
      );

      // 2. Gom nhóm theo patientProfileId
      const grouped = completedExams.reduce((acc, exam) => {
        const patient = exam.patientProfileId;
        if (!patient?._id) return acc;

        const id = patient._id;
        if (!acc[id]) {
          acc[id] = { patientId: id, soLanDaKham: 1, lichKham: [exam] };
        } else {
          acc[id].soLanDaKham += 1;
          acc[id].lichKham.push(exam);
        }
        return acc;
      }, {});

      // 3. Gọi API lấy chi tiết hồ sơ từng bệnh nhân
      const patientIds = Object.keys(grouped);
      const profiles = await Promise.all(
        patientIds.map(async (id) => {
          try {
            const profileRes = await fetchPatientProfilesByID(id);
            console.log("profileRes", profileRes);
            return profileRes?.data;
          } catch {
            return null;
          }
        })
      );

      // 4. Merge hồ sơ vào dữ liệu nhóm
      profiles.forEach((profile) => {
        if (profile && grouped[profile._id]) {
          grouped[profile._id] = {
            ...grouped[profile._id],
            fullName: profile.fullName || "",
            email: profile.email || "",
            phone: profile.phoneNumber || "",
            address: profile.address || {},
          };
        }
      });

      const result = Object.values(grouped);
      setDataOrder(result);
      setOriginalData(result);
      setPagination((prev) => ({ ...prev, total: result.length }));
    } catch (error) {
      console.error("Error fetching patient data:", error);
      setDataOrder([]);
      setPagination((prev) => ({ ...prev, total: 0 }));
    } finally {
      setLoading(false);
    }
  }, [user]);

  /** Fetch lại khi user hoặc reloadMedicalData thay đổi */
  useEffect(() => {
    fetchPatientData();
  }, [fetchPatientData, reloadMedicalData]);

  /** Xử lý xem chi tiết */
  const handleViewDetails = (record) => {
    setDataView(record.lichKham);
    setOpenView(true);
  };

  /** Tìm kiếm */
  const handleSearch = (keyword) => {
    const lowerKeyword = keyword.toLowerCase();
    const filtered = originalData.filter(
      (item) =>
        item.fullName?.toLowerCase().includes(lowerKeyword) ||
        item.email?.toLowerCase().includes(lowerKeyword) ||
        item.phone?.includes(keyword)
    );
    setDataOrder(filtered);
    setPagination((prev) => ({ ...prev, total: filtered.length, current: 1 }));
  };

  /** Cấu hình cột bảng */
  const columns = [
    {
      title: "STT",
      dataIndex: "stt",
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
          <span>Số điện thoại: {record.phone}</span> <br />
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
      dataIndex: "soLanDaKham",
      width: 200,
      render: (text) => <strong>{text} lần</strong>,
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
          span={24}
          style={{ padding: "10px 0 30px", fontSize: 20, textAlign: "center" }}
        >
          <span style={{ fontWeight: 550, color: "#2A95BF" }}>
            HỒ SƠ BỆNH NHÂN ĐÃ KHÁM
          </span>
        </Col>
      </Row>
      <Row gutter={[20, 10]}>
        <Col xs={24} style={{ display: "flex", justifyContent: "center" }}>
          <div style={{ width: "800px", maxWidth: "100%" }}>
            <SearchComponent
              onSearch={handleSearch}
              placeholder="Tìm bệnh nhân theo tên, email hoặc số điện thoại"
              className="search-patient"
            />
          </div>
        </Col>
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
            rowKey={(record) => record.patientId}
            locale={
              dataOrder.length === 0
                ? { emptyText: "Không có hồ sơ bệnh nhân phù hợp" }
                : {}
            }
          />
        </Col>
        <ModalPatientProfile
          openView={openView}
          setOpenView={setOpenView}
          dataView={dataView}
          setDataView={setDataView}
        />
      </Row>
    </>
  );
};

export default PatientProfile;
