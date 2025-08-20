import React, { useEffect, useState } from "react";
import { Table, Tag, Button } from "antd";
import dayjs from "dayjs";

import { getListBacSiByKhoa, getDanhSachCaLamViec } from "services/truongkhoa/truongkhoa.service";
import { useSelector } from "react-redux";

const PhanCongLichLamViec = () => {
  const [danhSachCaLamViec, setDanhSachCaLamViec] = useState([]);
  const [danhSachNhanVien, setDanhSachNhanVien] = useState([]);
  const [dataTable, setDataTable] = useState([]);
  const user = useSelector((state) => state.account.user);

  const [week] = useState([
    dayjs("2021-06-21"),
    dayjs("2021-06-22"),
    dayjs("2021-06-23"),
    dayjs("2021-06-24"),
    dayjs("2021-06-25"),
    dayjs("2021-06-26"),
    dayjs("2021-06-27"),
  ]);

  const fetchDanhSachNhanVien = async () => {
    try {
      const response = await getListBacSiByKhoa(user.khoa[0]._id);
      setDanhSachNhanVien(response.data || []);
    } catch (error) {
      console.error("Lỗi lấy danh sách nhân viên:", error);
    }
  };

  const fetchDanhSachCaLamViec = async () => {
    try {
      const response = await getDanhSachCaLamViec();
      setDanhSachCaLamViec(response.data || []);
    } catch (error) {
      console.error("Lỗi lấy danh sách ca làm việc:", error);
    }
  };

  useEffect(() => {
    fetchDanhSachNhanVien();
    fetchDanhSachCaLamViec();
  }, []);

  useEffect(() => {
    if (danhSachNhanVien.length > 0) {
      const mappedData = danhSachNhanVien.map((nv) => ({
        id: nv._id,
        name: nv.fullName,
        shifts: week.reduce((acc, day) => {
          acc[day.format("YYYY-MM-DD")] = [];
          return acc;
        }, {}),
      }));
      setDataTable(mappedData);
    }
  }, [danhSachNhanVien]);

  // Cấu hình cột
  const columns = [
    {
      title: "Nhân viên",
      dataIndex: "name",
      key: "name",
      fixed: "left",
      width: 200,
    },
    ...week.map((day) => ({
      title: `${day.format("ddd")} ${day.format("DD/MM")}`,
      dataIndex: "shifts",
      key: day.format("YYYY-MM-DD"),
      render: (shifts, record) => {
        const caTrongNgay = record.shifts?.[day.format("YYYY-MM-DD")] || [];
        if (caTrongNgay.length === 0) {
          return <span style={{ color: "#bbb" }}>—</span>;
        }
        return (
          <div>
            {caTrongNgay.map((ca, idx) => (
              <Tag
                key={idx}
                color={idx % 2 === 0 ? "green" : "blue"}
                style={{ marginBottom: "4px", display: "block" }}
              >
                {ca.start} - {ca.end} | {ca.ca}
              </Tag>
            ))}
          </div>
        );
      },
    })),
  ];

  return (
    <div>
      <h2>Phân công lịch làm việc (21/06/2021 - 27/06/2021)</h2>
      <Table
        columns={columns}
        dataSource={dataTable} 
        rowKey="id"
        bordered
        scroll={{ x: true }}
        pagination={false}
      />
      <div
        style={{
          marginTop: "16px",
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <Button type="primary">Đăng ký ngày</Button>
        <Button style={{ marginLeft: "8px" }}>Đăng ký tuần</Button>
      </div>
    </div>
  );
};

export default PhanCongLichLamViec;
