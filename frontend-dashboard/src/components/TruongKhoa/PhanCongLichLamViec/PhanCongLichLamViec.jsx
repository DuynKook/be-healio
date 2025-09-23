// PhanCongLichLamViec.tsx (hoặc .jsx)
import { useEffect, useState } from "react";
import {
  Table,
  Button,
  DatePicker,
  Space,
  Modal,
  Form,
  Select,
  message,
  Tabs,
  Calendar,
  Row,
  Col,
} from "antd";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);
const { RangePicker } = DatePicker;

import { useSelector } from "react-redux";
import { CalendarOutlined, CopyOutlined } from "@ant-design/icons";
import "./PhanCongLichLamViec.scss";
import {
  copyLichThangSau,
  fetchLichLamViecTuan,
  phanCongLichLamViec,
  updateWorkSchedule,
  fetchMonthlyWorkSchedules,
} from "../../../services/workSchedule.api";
import { fetchDanhSachCoSoVatChat } from "../../../services/facility.api";
import { getListBacSiByKhoa } from "../../../services/user.api";
import { getDanhSachCaLamViec } from "../../../services/shift.api";

const PhanCongLichLamViec = () => {
  const [danhSachCaLamViec, setDanhSachCaLamViec] = useState([]);
  const [danhSachNhanVien, setDanhSachNhanVien] = useState([]);
  const [weeks, setWeek] = useState(generateWeek(dayjs()));
  const [modalVisible, setModalVisible] = useState(false);
  const [assignedDoctors, setAssignedDoctors] = useState({});
  const [danhSachCoSoVatChat, setDanhSachCoSoVatChat] = useState([]);
  const [form] = Form.useForm();

  const user = useSelector((state) => state.account.user);

  const [weekOffset, setWeekOffset] = useState(0);
  const [data, setData] = useState([]); // raw response from server (may contain data property)
  const [loading, setLoading] = useState(false);
  const [copyModalVisible, setCopyModalVisible] = useState(false);
  const [sourceMonth, setSourceMonth] = useState(null);
  const [targetMonth, setTargetMonth] = useState(null);

  // NEW: calendar control + schedules map + edit modal
  const [calendarValue, setCalendarValue] = useState(
    dayjs().startOf("isoWeek")
  );
  const [schedulesMap, setSchedulesMap] = useState({}); // { "YYYY-MM-DD": { shiftId: scheduleObj } }
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [monthlySchedules, setMonthlySchedules] = useState([]);
  const [customRange, setCustomRange] = useState(null);

  const [editForm] = Form.useForm();

  useEffect(() => {
    loadWeeklyData(weekOffset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekOffset]);

  useEffect(() => {
    const loadMonthlyData = async () => {
      const year = calendarValue.year();
      const month = calendarValue.month() + 1; // dayjs month: 0-11
      const data = await fetchMonthlyWorkSchedules(year, month);
      console.log("Monthly schedules:", data);
      const schedulesArray = data?.data ?? data ?? [];
      setMonthlySchedules(schedulesArray);
      buildSchedulesMap(schedulesArray);
    };
    loadMonthlyData();
  }, [calendarValue]);

  const loadSchedulesByRange = async (range) => {
    if (!range || range.length !== 2) return;
    try {
      setLoading(true);
      const start = range[0].format("YYYY-MM-DD");
      const end = range[1].format("YYYY-MM-DD");
      // gọi API (bạn cần implement backend: fetchSchedulesByRange)
      const res = await fetchLichLamViecTuan(0, { start, end });
      const schedulesArray = res?.data ?? res ?? [];
      setData(schedulesArray);
      buildSchedulesMap(schedulesArray);
      setWeek(generateWeek(range[0])); // sync bảng
    } catch (err) {
      console.error("Lỗi load lịch theo khoảng:", err);
    } finally {
      setLoading(false);
    }
  };

  async function loadWeeklyData(offset = 0) {
    setLoading(true);
    try {
      const res = await fetchLichLamViecTuan(offset);
      // fetchLichLamViecTuan may return object with property `data` or array directly
      // Normalize:
      const schedulesArray = res?.data ?? res ?? [];
      setData(schedulesArray);
      buildSchedulesMap(schedulesArray);
      // sync calendar to weekOffset (show that week)
      setCalendarValue(dayjs().add(offset, "week").startOf("isoWeek"));
      setWeek(generateWeek(dayjs().add(offset, "week")));
    } catch (err) {
      console.error("Lỗi load week data:", err);
    } finally {
      setLoading(false);
    }
  }

  function generateWeek(baseDay) {
    const start = baseDay.startOf("isoWeek"); // Monday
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

  const fetchDanhSachNhanVien = async () => {
    try {
      const response = await getListBacSiByKhoa(user.khoa._id);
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
    fetchCoSoVatChat();
    fetchDanhSachNhanVien();
    fetchDanhSachCaLamViec();
  }, []);

  // Build a map for quick lookup: dateKey -> { shiftId -> schedule }
  const buildSchedulesMap = (schedulesArray) => {
    const map = {};
    for (const sch of schedulesArray || []) {
      const dateKey = dayjs(sch.date).format("YYYY-MM-DD");
      const shiftId = sch.shiftId?._id?.toString() || sch.shiftId?.toString();
      if (!map[dateKey]) map[dateKey] = {};
      // derive roomId and examinationType from first slot if present
      const firstSlot = (sch.slots && sch.slots[0]) || null;
      const roomId = firstSlot?.roomId?._id || firstSlot?.roomId || null;
      const examinationType =
        firstSlot?.examinationType || sch.examinationType || "offline";
      map[dateKey][shiftId] = {
        ...sch,
        roomId,
        examinationType,
      };
    }
    setSchedulesMap(map);
  };

  const renderDoctorTypeAndClinic = (key, shift) => {
    const obj = assignedDoctors[key] || {};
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
            <Select.Option key={nv._id} value={nv._1?._id ?? nv._id}>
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
                roomId: val === "online" ? "online" : prev[key]?.roomId,
              },
            }))
          }
        >
          <Select.Option value="online">online</Select.Option>
          <Select.Option value="offline">offline</Select.Option>
        </Select>

        {obj.type === "online" ? (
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
              .filter((cs) => cs.type === "CLINIC_ROOM")
              .map((cs) => (
                <Select.Option key={cs._id} value={cs._id}>
                  {cs.name} - {cs.location}
                </Select.Option>
              ))}
          </Select>
        )}
      </Space>
    );
  };

  // Save monthly assignments (existing)
  const handleSaveShift = async () => {
    try {
      const values = await form.validateFields();
      const monthStart = values.month.startOf("month");
      const monthEnd = values.month.endOf("month");
      const payloads = [];

      for (
        let d = monthStart.clone();
        d.isBefore(monthEnd) || d.isSame(monthEnd);
        d = d.add(1, "day")
      ) {
        const weekday = d.day(); // 0-6
        danhSachCaLamViec.forEach((ca) => {
          const obj = assignedDoctors[`pattern_${ca._id}_${weekday}`];
          if (obj?.doctorId) {
            const type = (obj.type || "offline").toLowerCase();

            // nếu user chưa chọn riêng thì mặc định lấy toàn bộ slots của ca
            const timeSlotIds =
              obj.timeSlotIds && obj.timeSlotIds.length > 0
                ? obj.timeSlotIds
                : ca.timeSlots?.map((ts) => ts._id);

            if (!timeSlotIds?.length) return; // bỏ qua ca không có slot

            payloads.push({
              doctorId: obj.doctorId,
              date: d.format("YYYY-MM-DD"),
              shiftId: ca._id,
              examinationType: type,
              roomId: type === "offline" ? obj.roomId : undefined, // chỉ gửi khi offline
              timeSlotIds,
            });
          }
        });
      }

      await phanCongLichLamViec({ assignments: payloads });
      message.success("Đã phân công lịch tháng!");
      setModalVisible(false);
      setAssignedDoctors({});
      form.resetFields();
      loadWeeklyData(weekOffset);
    } catch (error) {
      console.error(error);
      message.error("Phân công thất bại!");
    }
  };

  // ---------- Render table columns (unchanged) ----------
  const columns = [
    {
      title: "Nhân viên",
      dataIndex: "name",
      key: "name",
      fixed: "left",
      width: 150,
    },
    ...weeks.map((day) => ({
      title: day.format("DD/MM"),
      dataIndex: day.format("YYYY-MM-DD"),
      key: day.format("YYYY-MM-DD"),
      render: (slotsByShift) => {
        if (!slotsByShift || Object.keys(slotsByShift).length === 0) {
          return <span style={{ color: "#bbb" }}>-</span>;
        }

        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {Object.entries(slotsByShift).map(([shiftName, slots]) => (
              <div key={shiftName} style={{ marginBottom: 4 }}>
                <div style={{ fontWeight: 600, color: "#000" }}>
                  {shiftName}
                </div>
                {slots.map((s, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: "4px 6px",
                      borderRadius: 6,
                      background:
                        s.examinationType === "online" ? "#e6f7ff" : "#f6ffed",
                      border: "1px solid #d9d9d9",
                      fontSize: 12,
                      lineHeight: 1.5,
                      marginTop: 2,
                    }}
                  >
                    <div>
                      <b>{s.timeSlotId?.timeRange || s.timeRange}</b>
                    </div>
                    <div style={{ color: "#2A95BF", fontWeight: 500 }}>
                      {s.doctorId?.fullName || "Chưa phân công"}
                    </div>
                    <div>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "2px 6px",
                          borderRadius: 4,
                          background:
                            s.examinationType === "online"
                              ? "#1890ff"
                              : "#52c41a",
                          color: "#fff",
                          fontSize: 11,
                          marginRight: 6,
                        }}
                      >
                        {s.examinationType}
                      </span>
                      {s.examinationType === "online"
                        ? "Phòng trực tuyến"
                        : s.roomId?.name || "Chưa phân phòng"}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        );
      },
    })),
  ];

  // build dataSource (unchanged)
  const dataSource = danhSachNhanVien.map((nv) => {
    const row = { key: nv._id, name: nv.fullName };

    weeks.forEach((day) => {
      const dateKey = day.format("YYYY-MM-DD");
      const workSchedules = (data || []).filter(
        (sch) =>
          sch.doctorId?._id?.toString() === nv._id.toString() &&
          dayjs(sch.date).format("YYYY-MM-DD") === dateKey
      );

      // nhóm slot theo ca (shift)
      const slotsByShift = {};
      workSchedules.forEach((sch) => {
        const shiftName = sch.shiftId?.name || "Ca khác";
        if (!slotsByShift[shiftName]) slotsByShift[shiftName] = [];

        (sch.slots || []).forEach((slot) => {
          slotsByShift[shiftName].push({
            ...slot,
            shiftId: sch.shiftId,
            doctorId: sch.doctorId,
            date: sch.date,
          });
        });
      });

      const orderedShifts = {};
      ["Ca sáng", "Ca chiều"].forEach((key) => {
        if (slotsByShift[key]) orderedShifts[key] = slotsByShift[key];
      });
      Object.keys(slotsByShift).forEach((key) => {
        if (!orderedShifts[key]) orderedShifts[key] = slotsByShift[key];
      });

      row[dateKey] = orderedShifts;
    });

    return row;
  });

  const onCalendarPanelChange = async (value, mode) => {
    setCalendarValue(value);

    if (mode === "month") {
      try {
        setLoading(true);
        const year = value.year();
        const month = value.month() + 1;

        const schedules = await fetchMonthlyWorkSchedules(year, month);
        const schedulesArray = schedules?.data ?? schedules ?? [];

        setMonthlySchedules(schedulesArray);
        buildSchedulesMap(schedulesArray);
      } catch (err) {
        console.error("Lỗi load lịch tháng:", err);
      } finally {
        setLoading(false);
      }
    }
  };

  const onEditScheduleClick = (schedule) => {
    // prefill edit modal
    setEditingSchedule(schedule);
    editForm.setFieldsValue({
      date: dayjs(schedule.date),
      shiftId: schedule.shiftId?._id || schedule.shiftId,
      doctorId: schedule.doctorId?._id || schedule.doctorId,
      examinationType: schedule.examinationType || "offline",
      roomId: schedule.roomId || undefined,
    });
    setEditModalVisible(true);
  };

  const handleEditSave = async () => {
    try {
      const values = await editForm.validateFields();
      const payload = {
        date: values.date.format("YYYY-MM-DD"),
        shiftId: values.shiftId,
        roomId:
          values.examinationType === "offline" ? values.roomId : undefined,
        examinationType: values.examinationType,
      };

      await updateWorkSchedule(editingSchedule._id, payload);
      message.success("Cập nhật lịch thành công");
      setEditModalVisible(false);
      setEditingSchedule(null);
      loadWeeklyData(weekOffset);
    } catch (err) {
      console.error(err);
      message.error("Cập nhật thất bại");
    }
  };

  return (
    <div>
      <Row align="middle" justify="space-between" style={{ marginBottom: 16 }}>
        <Col flex="none">
          <span style={{ fontWeight: 550, color: "#2A95BF", fontSize: 20 }}>
            PHÂN CÔNG LỊCH LÀM VIỆC
          </span>
        </Col>

        <Col flex="none">
          <Space>
            <Button
              icon={<CopyOutlined />}
              onClick={() => setCopyModalVisible(true)}
            >
              Sao chép lịch sang tháng khác
            </Button>
            <Button
              type="primary"
              onClick={() => setModalVisible(true)}
              icon={<CalendarOutlined />}
            >
              PHÂN CÔNG LỊCH THÁNG
            </Button>
          </Space>
        </Col>
      </Row>

      <Space style={{ marginBottom: 16 }}>
        <Button onClick={() => setWeekOffset((prev) => prev - 1)}>
          Tuần trước
        </Button>
        <Button onClick={() => setWeekOffset(0)}>Tuần này</Button>

        <Button onClick={() => setWeekOffset((prev) => prev + 1)}>
          Tuần sau
        </Button>

        <RangePicker
          value={customRange}
          onChange={(val) => {
            setCustomRange(val);
            loadSchedulesByRange(val);
          }}
        />
      </Space>

      <Table
        bordered
        pagination={false}
        loading={loading}
        scroll={{ x: true }}
        columns={columns}
        dataSource={dataSource}
      />

      <Modal
        title={
          <div style={{ textAlign: "center", width: "100%" }}>
            PHÂN CÔNG LỊCH LÀM VIỆC THEO THÁNG
          </div>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={1500}
        bodyStyle={{ maxHeight: "80vh", overflowY: "auto" }}
        centered
      >
        <Form form={form} layout="vertical" initialValues={{ month: dayjs() }}>
          <Form.Item
            style={{ width: 200 }}
            name="month"
            label="CHỌN THÁNG"
            rules={[{ required: true, message: "Vui lòng chọn tháng" }]}
          >
            <DatePicker picker="month" style={{ width: "100%" }} />
          </Form.Item>

          <Tabs defaultactiveKey="pattern">
            <Tabs.TabPane tab="Mẫu tuần" key="pattern">
              <Table
                bordered
                pagination={false}
                scroll={{ x: true }}
                dataSource={danhSachCaLamViec.map((ca) => {
                  const row = { key: ca._id, shift: ca.name };
                  weeks.forEach((day) => {
                    const weekday = day.day(); // 0-6
                    row[weekday] = renderDoctorTypeAndClinic(
                      `pattern_${ca._id}_${weekday}`,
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
                  ...weeks.map((day) => ({
                    title: day.format("ddd"),
                    dataIndex: day.day(),
                    key: day.day(),
                  })),
                ]}
              />
            </Tabs.TabPane>

            <Tabs.TabPane tab="Điều chỉnh ngoại lệ" key="exceptions">
              <Calendar
                value={calendarValue}
                onPanelChange={onCalendarPanelChange}
                dateCellRender={(date) => {
                  const dateKey = date.format("YYYY-MM-DD");
                  return (
                    <div style={{ padding: 6 }}>
                      {danhSachCaLamViec.map((ca) => {
                        const schedule = schedulesMap?.[dateKey]?.[ca._id];
                        return (
                          <div key={ca._id} style={{ marginBottom: 6 }}>
                            <div style={{ fontWeight: 600, fontSize: 12 }}>
                              {ca.name}
                            </div>
                            {schedule ? (
                              <Button
                                type="link"
                                size="small"
                                onClick={() => onEditScheduleClick(schedule)}
                                style={{ padding: 0 }}
                              >
                                {schedule.doctorId?.fullName ||
                                  "Chưa phân công"}{" "}
                                - {schedule.examinationType}
                              </Button>
                            ) : (
                              renderDoctorTypeAndClinic(
                                `exception_${ca._id}_${dateKey}`,
                                ca
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                }}
              />

              <div style={{ marginTop: 12, display:"flex", justifyContent:"center",  }}>
                <Button
                  type="primary"
                  style={{width: "auto"}}
                  loading={loading}
                  onClick={async () => {
                    try {
                      const payloads = [];
                      Object.entries(assignedDoctors).forEach(([key, val]) => {
                        if (!key.startsWith("exception_")) return;
                        const [, shiftId, dateKey] = key.split("_");
                        if (!val?.doctorId) return;
                        payloads.push({
                          doctorId: val.doctorId,
                          date: dateKey,
                          shiftId,
                          examinationType: (
                            val.type || "offline"
                          ).toLowerCase(),
                          roomId:
                            val.type === "offline" ? val.roomId : undefined,
                        });
                      });
                      if (payloads.length === 0) {
                        return message.info("Không có ngoại lệ nào để lưu");
                      }
                      // re-use monthly assign endpoint for multiple single-day assignments
                      await phanCongLichLamViec({ assignments: payloads });
                      message.success("Lưu ngoại lệ thành công");
                      setAssignedDoctors({});
                      loadWeeklyData(weekOffset);
                    } catch (err) {
                      console.error(err);
                      message.error("Lưu ngoại lệ thất bại");
                    }
                  }}
                >
                  Lưu ngoại lệ
                </Button>
              </div>
            </Tabs.TabPane>
          </Tabs>
        </Form>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 8,
            marginTop: 16,
          }}
        >
          <Button
            size="large"
            style={{ width: "auto" }}
            onClick={() => setModalVisible(false)}
          >
            Cancel
          </Button>
          <Button
            size="large"
            style={{ width: "auto" }}
            type="primary"
            onClick={handleSaveShift}
            loading={loading}
          >
            Lưu lịch tháng
          </Button>
        </div>
      </Modal>

      {/* Copy modal (unchanged) */}
      <Modal
        title={
          <div style={{ textAlign: "center", fontWeight: 600, fontSize: 18 }}>
            SAO CHÉP LỊCH LÀM VIỆC THÁNG
          </div>
        }
        open={copyModalVisible}
        onCancel={() => setCopyModalVisible(false)}
        footer={null}
        centered
      >
        <div style={{ padding: "8px 0" }}>
          <div style={{ marginBottom: 16 }}>
            <label
              style={{ display: "block", marginBottom: 6, fontWeight: 500 }}
            >
              Chọn tháng nguồn
            </label>
            <DatePicker
              picker="month"
              style={{ width: "100%" }}
              value={sourceMonth}
              onChange={(val) => setSourceMonth(val)}
              placeholder="Chọn tháng nguồn"
              getPopupContainer={(trigger) => trigger.parentNode}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label
              style={{ display: "block", marginBottom: 6, fontWeight: 500 }}
            >
              Chọn tháng đích
            </label>
            <DatePicker
              picker="month"
              style={{ width: "100%" }}
              value={targetMonth}
              onChange={(val) => setTargetMonth(val)}
              placeholder="Chọn tháng đích"
              getPopupContainer={(trigger) => trigger.parentNode}
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
              marginTop: 16,
            }}
          >
            <Button onClick={() => setCopyModalVisible(false)}>Hủy</Button>
            <Button
              loading={loading}
              type="primary"
              onClick={async () => {
                try {
                  if (!sourceMonth || !targetMonth)
                    return message.warning(
                      "Vui lòng chọn tháng nguồn và tháng đích"
                    );
                  const payload = {
                    sourceYear: sourceMonth.year(),
                    sourceMonth: sourceMonth.month() + 1,
                    targetYear: targetMonth.year(),
                    targetMonth: targetMonth.month() + 1,
                  };
                  const res = await copyLichThangSau(payload);
                  message.success(res.message || "Đã sao chép lịch!");
                  setCopyModalVisible(false);
                } catch (error) {
                  console.error(error);
                  message.error("Sao chép thất bại!");
                }
              }}
            >
              Đồng ý
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        title="Chỉnh sửa lịch"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        onOk={handleEditSave}
        footer={null}
      >
        <Form form={editForm} layout="vertical">
          <Form.Item name="date" label="Ngày" rules={[{ required: true }]}>
            <DatePicker />
          </Form.Item>

          <Form.Item name="shiftId" label="Ca" rules={[{ required: true }]}>
            <Select>
              {danhSachCaLamViec.map((ca) => (
                <Select.Option key={ca._id} value={ca._id}>
                  {ca.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="doctorId"
            label="Bác sĩ"
            rules={[{ required: true }]}
          >
            <Select>
              {danhSachNhanVien.map((d) => (
                <Select.Option key={d._id} value={d._id}>
                  {d.fullName}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="examinationType" label="Loại khám">
            <Select>
              <Select.Option value="offline">Khám trực tiếp</Select.Option>
              <Select.Option value="online">Khám trực tuyến</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item noStyle shouldUpdate>
            {() =>
              editForm.getFieldValue("examinationType") === "offline" && (
                <Form.Item name="roomId" label="Phòng khám">
                  <Select>
                    {danhSachCoSoVatChat
                      .filter((cs) => cs.type === "CLINIC_ROOM")
                      .map((cs) => (
                        <Select.Option key={cs._id} value={cs._id}>
                          {cs.name} - {cs.location}
                        </Select.Option>
                      ))}
                  </Select>
                </Form.Item>
              )
            }
          </Form.Item>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 16,
            }}
          >
            <Button
              onClick={() => setEditModalVisible(false)}
              style={{ marginRight: 8 }}
            >
              Hủy
            </Button>
            <Button type="primary" onClick={handleEditSave} loading={loading}>
              Lưu
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default PhanCongLichLamViec;
