import React, { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Button,
  DatePicker,
  Space,
  Modal,
  Form,
  Select,
  Radio,
  message,
  Tabs,
  Calendar,
} from "antd";
import dayjs from "dayjs";
import {
  getListBacSiByKhoa,
  getDanhSachCaLamViec,
  phanCongLichLamViec,
  fetchDanhSachCoSoVatChat,
} from "services/truongkhoa/truongkhoa.service";
import { useSelector } from "react-redux";
import { CalendarOutlined } from "@ant-design/icons";

const { MonthPicker } = DatePicker;

const PhanCongLichLamViec = () => {
  const [danhSachCaLamViec, setDanhSachCaLamViec] = useState([]);
  const [danhSachNhanVien, setDanhSachNhanVien] = useState([]);
  const [dataTable, setDataTable] = useState([]);
  const [week, setWeek] = useState(generateWeek(dayjs()));

  const [modalVisible, setModalVisible] = useState(false);
  const [registerType, setRegisterType] = useState("day");
  const [assignedDoctors, setAssignedDoctors] = useState({});
  const [danhSachCoSoVatChat, setDanhSachCoSoVatChat] = useState([]);
  const [form] = Form.useForm();

  const user = useSelector((state) => state.account.user);

  function generateWeek(baseDay) {
    const d = baseDay.startOf("day");
    const diffToMonday = (d.day() + 6) % 7;
    const start = d.subtract(diffToMonday, "day");
    return Array.from({ length: 7 }, (_, i) => start.add(i, "day"));
  }

  const fetchCoSoVatChat = async () => {
    try {
      const response = await fetchDanhSachCoSoVatChat();
      setDanhSachCoSoVatChat(response.data || []);
    } catch (error) {
      console.error("Lỗi lấy danh sách cơ sở vật chất:", error);
    }
  };

  useEffect(() => {
    fetchCoSoVatChat();
  }, []);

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
  }, [danhSachNhanVien, week]);

  const disablePastDate = (current) =>
    current && current < dayjs().startOf("day");

  const renderDoctorTypeAndClinic = (key, shift) => {
    const obj = assignedDoctors[key] || {};
    const selectedDoctorIds = Object.values(assignedDoctors)
      .filter((o) => o?.doctorId && o !== obj) // exclude current row
      .map((o) => o.doctorId);

    return (
      <Space direction="vertical" style={{ width: "100%" }}>
        <Select
          placeholder="Chọn bác sĩ"
          style={{ width: 180 }}
          value={obj.doctorId}
          onChange={(val) =>
            setAssignedDoctors((prev) => ({
              ...prev,
              [key]: { ...(prev[key] || {}), doctorId: val },
            }))
          }
        >
          {danhSachNhanVien.map((nv) => (
            <Select.Option
              key={nv._id}
              value={nv._id}
              disabled={selectedDoctorIds.includes(nv._id)} // chặn trùng ca
            >
              {nv.fullName}
            </Select.Option>
          ))}
        </Select>

        {/* Loại khám */}
        <Select
          placeholder="Loại khám"
          style={{ width: 120 }}
          value={obj.type}
          onChange={(val) =>
            setAssignedDoctors((prev) => ({
              ...prev,
              [key]: {
                ...(prev[key] || {}),
                type: val,
                roomId: val === "ONLINE" ? "ONLINE" : prev[key]?.roomId,
              },
            }))
          }
        >
          <Select.Option value="ONLINE">Online</Select.Option>
          <Select.Option value="OFFLINE">Offline</Select.Option>
        </Select>

        {/* Chọn phòng khám nếu OFFLINE */}
        {obj.type === "ONLINE" ? (
          <span style={{ color: "#888" }}>Phòng trực tuyến</span>
        ) : (
          <Select
            placeholder="Chọn phòng khám"
            style={{ width: 180 }}
            value={obj.roomId}
            onChange={(val) =>
              setAssignedDoctors((prev) => ({
                ...prev,
                [key]: { ...(prev[key] || {}), roomId: val },
              }))
            }
          >
            {danhSachCoSoVatChat
              .filter((cs) => cs.loai === "PHONG_KHAM")
              .map((cs) => (
                <Select.Option key={cs._id} value={cs._id}>
                  {cs.ten} - {cs.viTri}
                </Select.Option>
              ))}
          </Select>
        )}

        {/* Chọn khung giờ */}
        {shift?.timeRanges?.length > 0 && (
          <Select
            mode="multiple"
            allowClear
            placeholder="Chọn khung giờ (bỏ trống = tất cả)"
            style={{ width: "100%" }}
            value={obj.timeRanges}
            onChange={(val) =>
              setAssignedDoctors((prev) => ({
                ...prev,
                [key]: { ...(prev[key] || {}), timeRanges: val },
              }))
            }
          >
            {shift.timeRanges.map((range, idx) => (
              <Select.Option key={idx} value={range}>
                {range}
              </Select.Option>
            ))}
          </Select>
        )}
      </Space>
    );
  };

  const handleSaveShift = async () => {
    try {
      const values = await form.validateFields();
      let payloads = [];

      if (registerType === "day") {
        const date = values.date.format("YYYY-MM-DD");
        Object.entries(assignedDoctors).forEach(([shiftId, obj]) => {
          if (obj?.doctorId) {
            const caLamViec = danhSachCaLamViec.find((c) => c._id === shiftId);

            payloads.push({
              doctorId: obj.doctorId,
              date,
              shiftId,
              examinationType: obj.type || "OFFLINE",
              roomId: obj.roomId,
              timeRanges: obj.timeRanges?.length
                ? obj.timeRanges
                : caLamViec?.timeRanges || [],
            });
          }
        });
      }

      if (registerType === "week") {
        Object.entries(assignedDoctors).forEach(([key, obj]) => {
          if (obj?.doctorId) {
            const [shiftId, date] = key.split("_");
            const caLamViec = danhSachCaLamViec.find((c) => c._id === shiftId);

            payloads.push({
              doctorId: obj.doctorId,
              date,
              shiftId,
              examinationType: obj.type || "OFFLINE",
              roomId: obj.roomId,
              timeRanges: obj.timeRanges?.length
                ? obj.timeRanges
                : caLamViec?.timeRanges || [],
            });
          }
        });
      }

      if (registerType === "month") {
        const monthStart = values.month.startOf("month");
        const monthEnd = values.month.endOf("month");

        for (
          let d = monthStart;
          d.isBefore(monthEnd) || d.isSame(monthEnd);
          d = d.add(1, "day")
        ) {
          const weekdayKey = d.format("YYYY-MM-DD");
          danhSachCaLamViec.forEach((ca) => {
            const obj = assignedDoctors[`pattern_${ca._id}_${weekdayKey}`];
            if (obj?.doctorId) {
              const caLamViec = danhSachCaLamViec.find(
                (c) => c._id === shiftId
              );

              payloads.push({
                doctorId: obj.doctorId,
                date: weekdayKey,
                shiftId: ca._id,
                examinationType: obj.type || "OFFLINE",
                roomId: obj.roomId,
                timeRanges: obj.timeRanges?.length
                  ? obj.timeRanges
                  : caLamViec?.timeRanges || [],
              });
            }
          });
        }

        Object.entries(assignedDoctors).forEach(([key, obj]) => {
          if (key.startsWith("exception_") && obj?.doctorId) {
            const [, shiftId, date] = key.split("_");
            const caLamViec = danhSachCaLamViec.find((c) => c._id === shiftId);

            payloads.push({
              doctorId: obj.doctorId,
              date,
              shiftId,
              examinationType: obj.type || "OFFLINE",
              roomId: obj.roomId,
              timeRanges: obj.timeRanges?.length
                ? obj.timeRanges
                : caLamViec?.timeRanges || [],
            });
          }
        });
      }

      await Promise.all(payloads.map((p) => phanCongLichLamViec(p)));

      message.success("Đã phân công lịch làm việc!");
      setModalVisible(false);
      setAssignedDoctors({});
      form.resetFields();
    } catch (error) {
      console.error(error);
      message.error("Phân công thất bại!");
    }
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
        }}
      >
        <h3 style={{ margin: 0 }}>
          QUẢN LÝ LỊCH LÀM VIỆC ({week[0].format("DD/MM")} -{" "}
          {week[6].format("DD/MM")})
        </h3>
        <Button
          type="primary"
          onClick={() => setModalVisible(true)}
          style={{ float: "right", width: "auto" }}
          icon={<CalendarOutlined />}
        >
          PHÂN CÔNG LỊCH LÀM VIỆC
        </Button>
      </div>

      <Space style={{ marginBottom: "16px" }}>
        <Button
          onClick={() => setWeek(generateWeek(week[0].subtract(7, "day")))}
        >
          Tuần trước
        </Button>
        <Button onClick={() => setWeek(generateWeek(dayjs()))}>Tuần này</Button>
        <Button onClick={() => setWeek(generateWeek(week[0].add(7, "day")))}>
          Tuần sau
        </Button>
      </Space>

      <Table
        columns={[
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
              const caTrongNgay =
                record.shifts?.[day.format("YYYY-MM-DD")] || [];
              if (!caTrongNgay.length)
                return <span style={{ color: "#bbb" }}>—</span>;
              return (
                <div>
                  {caTrongNgay.map((ca, idx) => (
                    <Tag
                      key={idx}
                      color={idx % 2 === 0 ? "green" : "blue"}
                      style={{ marginBottom: 4, display: "block" }}
                    >
                      {ca.ca}: {ca.timeRanges.join(", ")}
                    </Tag>
                  ))}
                </div>
              );
            },
          })),
        ]}
        dataSource={dataTable}
        rowKey="id"
        bordered
        scroll={{ x: true }}
        pagination={false}
      />

      <Modal
        title={
          <div style={{ textAlign: "center", width: "100%" }}>
            PHÂN CÔNG LỊCH LÀM VIỆC
          </div>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={1200}
        bodyStyle={{ maxHeight: "80vh", overflowY: "auto" }}
        centered
      >
        <Form form={form} layout="vertical">
          <Form.Item label="Hình thức đăng ký" name="type" initialValue="day">
            <Radio.Group
              value={registerType}
              onChange={(e) => setRegisterType(e.target.value)}
            >
              <Radio value="day">Ngày</Radio>
              <Radio value="week">Tuần</Radio>
              <Radio value="month">Tháng</Radio>
            </Radio.Group>
          </Form.Item>

          {/* DAY */}
          {registerType === "day" && (
            <>
              <Form.Item name="date" label="Ngày" rules={[{ required: true }]}>
                <DatePicker disabledDate={disablePastDate} />
              </Form.Item>
              {danhSachCaLamViec.map((ca) => (
                <Form.Item key={ca._id} label={ca.name}>
                  {renderDoctorTypeAndClinic(ca._id, ca)}
                </Form.Item>
              ))}
            </>
          )}

          {/* WEEK */}
          {registerType === "week" && (
            <>
              <Form.Item name="week" label="Tuần" rules={[{ required: true }]}>
                <DatePicker
                  picker="week"
                  disabledDate={disablePastDate}
                  onChange={(date) => {
                    if (date) {
                      const startOfWeek = date.clone().startOf("week");
                      const newWeek = Array.from({ length: 7 }, (_, i) =>
                        startOfWeek.clone().add(i, "day")
                      );
                      setWeek(newWeek);
                    } else setWeek([]);
                  }}
                />
              </Form.Item>

              <Table
                bordered
                pagination={false}
                scroll={{ x: true }}
                dataSource={danhSachCaLamViec.map((ca) => {
                  const row = { key: ca._id, shift: ca.name };
                  week.forEach((day) => {
                    const dateKey = day.format("YYYY-MM-DD");
                    row[dateKey] = renderDoctorTypeAndClinic(
                      `${ca._id}_${dateKey}`
                    );
                  });
                  return row;
                })}
                columns={[
                  {
                    title: "Ca",
                    dataIndex: "shift",
                    key: "shift",
                    fixed: "left",
                    width: 120,
                  },
                  ...week.map((day) => ({
                    title: `${day.format("ddd")} ${day.format("DD/MM")}`,
                    dataIndex: day.format("YYYY-MM-DD"),
                    key: day.format("YYYY-MM-DD"),
                  })),
                ]}
              />
            </>
          )}

          {/* MONTH */}
          {registerType === "month" && (
            <>
              <Form.Item
                name="month"
                label="Tháng"
                rules={[{ required: true }]}
              >
                <MonthPicker disabledDate={disablePastDate} />
              </Form.Item>

              <Tabs defaultActiveKey="pattern">
                <Tabs.TabPane tab="Mẫu tuần" key="pattern">
                  <Table
                    bordered
                    pagination={false}
                    scroll={{ x: true }}
                    dataSource={danhSachCaLamViec.map((ca) => {
                      const row = { key: ca._id, shift: ca.name };
                      week.forEach((day) => {
                        const dateKey = day.format("YYYY-MM-DD");
                        row[dateKey] = renderDoctorTypeAndClinic(
                          `pattern_${ca._id}_${dateKey}`,
                          ca
                        );
                      });
                      return row;
                    })}
                    columns={[
                      {
                        title: "Ca",
                        dataIndex: "shift",
                        key: "shift",
                        fixed: "left",
                        width: 120,
                      },
                      ...week.map((day) => ({
                        title: day.format("ddd"),
                        dataIndex: day.format("YYYY-MM-DD"),
                        key: day.format("YYYY-MM-DD"),
                      })),
                    ]}
                  />
                </Tabs.TabPane>

                <Tabs.TabPane tab="Điều chỉnh ngoại lệ" key="exceptions">
                  <Calendar
                    dateCellRender={(date) => {
                      const dateKey = date.format("YYYY-MM-DD");
                      return (
                        <div style={{ padding: 2 }}>
                          {danhSachCaLamViec.map((ca) => (
                            <div key={ca._id} style={{ marginBottom: 4 }}>
                              {renderDoctorTypeAndClinic(
                                `exception_${ca._id}_${dateKey}`,
                                ca
                              )}
                            </div>
                          ))}
                        </div>
                      );
                    }}
                  />
                </Tabs.TabPane>
              </Tabs>
            </>
          )}
        </Form>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            marginTop: 16,
          }}
        >
          <Button onClick={() => setModalVisible(false)}>Cancel</Button>
          <Button type="primary" onClick={handleSaveShift}>
            OK
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default PhanCongLichLamViec;
