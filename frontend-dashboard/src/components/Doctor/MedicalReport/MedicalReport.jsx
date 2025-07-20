// Form nhập phiếu khám bệnh đầy đủ cho khám OFFLINE
import React from "react";
import {
  Form,
  Input,
  DatePicker,
  Select,
  Tabs,
  Divider,
  Button,
  InputNumber,
  Collapse,
  Space,
  Checkbox,
  Row,
  Col,
  Card,
  Descriptions,
  Tooltip,
} from "antd";
import {
  DeleteOutlined,
  DownloadOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import html2pdf from "html2pdf.js";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "./Report.css"; // Import CSS for styling the report

const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;
const { TabPane } = Tabs;

const MedicalReport = () => {
  const [form] = Form.useForm();

  const handleSubmit = (values) => {
    console.log("Dữ liệu gửi lên:", values);
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById("pdf-content");
    if (!element) return;

    // Ẩn các phần tử không cần in
    const noPrintElements = document.querySelectorAll(".no-print");
    noPrintElements.forEach((el) => {
      el.style.display = "none";
    });
    // Mở tất cả các panel nếu chưa mở
    const allPanels = element.querySelectorAll(".ant-collapse-item");
    allPanels.forEach((panel) => {
      const header = panel.querySelector(".ant-collapse-header");
      if (header && !panel.classList.contains("ant-collapse-item-active")) {
        header.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }
    });

    // Chuyển lần lượt qua từng tab trong Tabs (nếu có)
    const tabList = element.querySelectorAll(".ant-tabs-tab");
    for (let i = 0; i < tabList.length; i++) {
      tabList[i].click();
      await new Promise((r) => setTimeout(r, 200)); // Cho thời gian render
    }

    // Đợi thêm để đảm bảo render xong hết
    await new Promise((r) => setTimeout(r, 500));

    const opt = {
      margin: 10,
      filename: "phieu-kham-benh.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: true,
      },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: "portrait",
      },
      pagebreak: {
        mode: ["avoid-all", "css", "legacy"],
      },
    };

    html2pdf().set(opt).from(element).save();
  };

  const ketQuaXetNghiem = [
    {
      maPhieu: "XN20240701",
      ngayThucHien: "2025-07-01",
      bacSiThucHien: "BS. Nguyễn Văn A",
      chiSo: [
        { ten: "Glucose", giaTri: "5.8 mmol/L", binhThuong: "3.9 - 6.4" },
        {
          ten: "Cholesterol toàn phần",
          giaTri: "4.5 mmol/L",
          binhThuong: "< 5.2",
        },
      ],
      ketLuan: "Các chỉ số trong giới hạn bình thường.",
    },
    {
      maPhieu: "XN20240702",
      ngayThucHien: "2025-07-02",
      bacSiThucHien: "BS. Lê Thị B",
      chiSo: [
        { ten: "Hồng cầu", giaTri: "4.7 T/L", binhThuong: "4.2 - 5.4" },
        { ten: "Bạch cầu", giaTri: "6.1 G/L", binhThuong: "4.0 - 10.0" },
      ],
      ketLuan: "Huyết học bình thường.",
    },
  ];

  const ketQuaCanLamSang = [
    {
      maPhieu: "CLS20240701",
      ngayThucHien: "2025-07-01",
      kyThuat: "Siêu âm bụng tổng quát",
      bacSiThucHien: "BS. Trần Văn C",
      ketLuan: "Gan không to, không thấy u. Thận 2 bên bình thường.",
    },
    {
      maPhieu: "CLS20240702",
      ngayThucHien: "2025-07-03",
      kyThuat: "X-quang tim phổi",
      bacSiThucHien: "BS. Hồ Thị D",
      ketLuan: "Phổi không thấy tổn thương. Tim bình thường.",
    },
  ];

  const styles = {
    "@media print": {
      ".no-print": {
        display: "none !important",
      },
    },
  };

  return (
    <div>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        style={{
          maxWidth: 1000,
          margin: "0 auto",
          padding: 24,
          background: "#fff",
          borderRadius: 8,
          overflow: "visible",
        }}
        id="pdf-content"
      >
        <Row justify="center">
          <Col>
            <h4 style={{ textAlign: "center", marginBottom: 16 }}>
              PHIẾU KHÁM BỆNH
            </h4>
          </Col>
        </Row>
        <Collapse
          defaultActiveKey={["1", "2", "3", "4", "5", "6", "7", "8"]}
          ghost
        >
          {/* 1. Thông tin bệnh nhân */}
          <Panel header="1. Thông tin bệnh nhân" key="1">
            <Form.Item
              name="fullName"
              label="Họ tên bệnh nhân"
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
            <Form.Item name="dateOfBirth" label="Ngày sinh">
              <DatePicker />
            </Form.Item>
            <Form.Item name="gender" label="Giới tính">
              <Select placeholder="Chọn giới tính">
                <Option value="male">Nam</Option>
                <Option value="female">Nữ</Option>
              </Select>
            </Form.Item>
            <Form.Item name="doctorName" label="Bác sĩ khám">
              <Input />
            </Form.Item>
            <Form.Item name="examDate" label="Ngày khám">
              <DatePicker />
            </Form.Item>
          </Panel>

          {/* 2. Lý do khám & tiền sử */}
          <Panel header="2. Lý do khám & Tiền sử bệnh" key="2">
            <Form.Item name="reason" label="Lý do đến khám">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="medicalHistory" label="Tiền sử bệnh (bản thân)">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="familyHistory" label="Tiền sử bệnh (gia đình)">
              <TextArea rows={2} />
            </Form.Item>
          </Panel>

          {/* 3. Khám lâm sàng */}
          <Panel header="3. Khám lâm sàng" key="3">
            <h4>Dấu hiệu sinh tồn:</h4>
            <Space direction="vertical" style={{ width: "100%" }}>
              <Form.Item name="pulse" label="Mạch (lần/phút)">
                <InputNumber min={0} style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item name="temperature" label="Nhiệt độ (°C)">
                <InputNumber min={0} step={0.1} style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item name="bloodPressure" label="Huyết áp (mmHg)">
                <Input placeholder="VD: 120/80" />
              </Form.Item>
              <Form.Item name="respiratoryRate" label="Nhịp thở (lần/phút)">
                <InputNumber min={0} style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item name="otherVitalSigns" label="Khác (nếu có)">
                <TextArea rows={2} />
              </Form.Item>
            </Space>

            <Divider />
            <h4>Khám các cơ quan:</h4>
            <Form.Item name="cardioExam" label="Tim mạch">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="respiratoryExam" label="Hô hấp">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="abdominalExam" label="Tiêu hóa">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="neuroExam" label="Thần kinh">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="otherSystems" label="Khác">
              <TextArea rows={2} />
            </Form.Item>
          </Panel>

          {/* 4. Đề nghị xét nghiệm & chẩn đoán hình ảnh học */}
          <Panel header="4. Đề nghị cận lâm sàng" key="4">
            <Form.Item label="Đề nghị xét nghiệm">
              <Form.Item name="xetNghiem_checkboxes" noStyle>
                <Checkbox.Group>
                  <Row gutter={[8, 8]}>
                    <Col span={12}>
                      <Checkbox value="Xét nghiệm máu">Xét nghiệm máu</Checkbox>
                    </Col>
                    <Col span={12}>
                      <Checkbox value="Xét nghiệm nước tiểu">
                        Xét nghiệm nước tiểu
                      </Checkbox>
                    </Col>
                    <Col span={12}>
                      <Checkbox value="Đường huyết">Đường huyết</Checkbox>
                    </Col>
                    <Col span={12}>
                      <Checkbox value="Men gan">Men gan</Checkbox>
                    </Col>
                    <Col span={12}>
                      <Checkbox value="Điện giải đồ">Điện giải đồ</Checkbox>
                    </Col>
                  </Row>
                </Checkbox.Group>
              </Form.Item>
              <Form.Item name="xetNghiem_khac" style={{ marginTop: 12 }}>
                <Input placeholder="Khác (nếu có)" />
              </Form.Item>
            </Form.Item>

            <Form.Item label="Chẩn đoán hình ảnh">
              <Form.Item name="chanDoanHinhAnh_checkboxes" noStyle>
                <Checkbox.Group>
                  <Row gutter={[8, 8]}>
                    <Col span={12}>
                      <Checkbox value="Chụp X-quang">Chụp X-quang</Checkbox>
                    </Col>
                    <Col span={12}>
                      <Checkbox value="Siêu âm bụng">Siêu âm bụng</Checkbox>
                    </Col>
                    <Col span={12}>
                      <Checkbox value="Chụp CT Scanner">
                        Chụp CT Scanner
                      </Checkbox>
                    </Col>
                    <Col span={12}>
                      <Checkbox value="Chụp MRI">Chụp MRI</Checkbox>
                    </Col>
                    <Col span={12}>
                      <Checkbox value="Điện tim (ECG)">Điện tim (ECG)</Checkbox>
                    </Col>
                  </Row>
                </Checkbox.Group>
              </Form.Item>
              <Form.Item name="chanDoanHinhAnh_khac" style={{ marginTop: 12 }}>
                <Input placeholder="Khác (nếu có)" />
              </Form.Item>
            </Form.Item>
          </Panel>

          {/* 5. Kết quả cận lâm sàng */}
          <Panel header="5. Kết quả cận lâm sàng" key="5">
            <Tabs type="card">
              {/* TAB: Kết quả Xét nghiệm */}
              <TabPane tab="Kết quả Xét nghiệm" key="xn">
                {ketQuaXetNghiem.map((phieu, index) => (
                  <Card
                    key={index}
                    title={`Phiếu XN: ${phieu.maPhieu}`}
                    style={{ marginBottom: 16 }}
                    bordered
                  >
                    <Descriptions column={1} size="small">
                      <Descriptions.Item label="Ngày thực hiện">
                        {phieu.ngayThucHien}
                      </Descriptions.Item>
                      <Descriptions.Item label="Bác sĩ thực hiện">
                        {phieu.bacSiThucHien}
                      </Descriptions.Item>
                      <Descriptions.Item label="Chỉ số xét nghiệm">
                        <ul style={{ paddingLeft: 20 }}>
                          {phieu.chiSo.map((cs, i) => (
                            <li key={i}>
                              <strong>{cs.ten}:</strong> {cs.giaTri}{" "}
                              <span style={{ color: "#888" }}>
                                (BT: {cs.binhThuong})
                              </span>
                            </li>
                          ))}
                        </ul>
                      </Descriptions.Item>
                      <Descriptions.Item label="Kết luận">
                        <i>{phieu.ketLuan}</i>
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                ))}
              </TabPane>

              {/* TAB: Kết quả Cận lâm sàng */}
              <TabPane tab="Kết quả Cận lâm sàng" key="6">
                {ketQuaCanLamSang.map((phieu, index) => (
                  <Card
                    key={index}
                    title={`Phiếu CLS: ${phieu.maPhieu}`}
                    style={{ marginBottom: 16 }}
                    bordered
                  >
                    <Descriptions column={1} size="small">
                      <Descriptions.Item label="Ngày thực hiện">
                        {phieu.ngayThucHien}
                      </Descriptions.Item>
                      <Descriptions.Item label="Kỹ thuật">
                        {phieu.kyThuat}
                      </Descriptions.Item>
                      <Descriptions.Item label="Bác sĩ thực hiện">
                        {phieu.bacSiThucHien}
                      </Descriptions.Item>
                      <Descriptions.Item label="Kết luận">
                        <i>{phieu.ketLuan}</i>
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                ))}
              </TabPane>
            </Tabs>
          </Panel>

          {/* 6. Chẩn đoán */}
          <Panel header="6. Chẩn đoán" key="7">
            <Form.Item name="preliminaryDiagnosis" label="Chẩn đoán sơ bộ">
              <TextArea />
            </Form.Item>
            <Form.Item name="finalDiagnosis" label="Chẩn đoán xác định">
              <TextArea />
            </Form.Item>
            <Form.Item
              name="differentialDiagnosis"
              label="Chẩn đoán phân biệt (nếu có)"
            >
              <TextArea />
            </Form.Item>
          </Panel>

          {/* 7. Đơn thuốc */}
          <Panel header="7. Đơn thuốc" key="8">
            <Form.List name="prescriptions">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }) => (
                    <div key={key} style={{ marginBottom: 16 }}>
                      <Row gutter={16} align="middle">
                        <Col span={6}>
                          <Form.Item
                            {...restField}
                            name={[name, "name"]}
                            label="Tên thuốc"
                            rules={[
                              { required: true, message: "Nhập tên thuốc" },
                            ]}
                          >
                            <Input placeholder="Paracetamol" />
                          </Form.Item>
                        </Col>

                        <Col span={3}>
                          <Form.Item
                            {...restField}
                            name={[name, "dosage"]}
                            label="Liều lượng"
                          >
                            <Input placeholder="500mg" />
                          </Form.Item>
                        </Col>

                        <Col span={3}>
                          <Form.Item
                            {...restField}
                            name={[name, "frequency"]}
                            label="Lần/ngày"
                          >
                            <InputNumber
                              min={1}
                              max={10}
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>

                        <Col span={3}>
                          <Form.Item
                            {...restField}
                            name={[name, "days"]}
                            label="Số ngày"
                          >
                            <InputNumber min={1} style={{ width: "100%" }} />
                          </Form.Item>
                        </Col>

                        <Col span={6}>
                          <Form.Item
                            {...restField}
                            name={[name, "note"]}
                            label="Ghi chú"
                          >
                            <Input placeholder="Uống sau ăn" />
                          </Form.Item>
                        </Col>

                        <Col span={3}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              height: "100%",
                            }}
                          >
                            <Tooltip title="Xóa thuốc">
                              <Button
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => remove(name)}
                              >
                                Xóa thuốc
                              </Button>
                            </Tooltip>
                          </div>
                        </Col>
                      </Row>
                      <Divider />
                    </div>
                  ))}
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    icon={<PlusOutlined />}
                    block
                  >
                    Thêm thuốc
                  </Button>
                </>
              )}
            </Form.List>
          </Panel>

          {/* 8. Ghi chú cuối */}
          <Panel header="8. Ghi chú & hướng dẫn" key="8">
            <Form.Item
              name="notes"
              label="Ghi chú thêm / Tư vấn / Hướng dẫn chăm sóc"
            >
              <TextArea rows={3} />
            </Form.Item>
          </Panel>
        </Collapse>

        <Divider />
        <div className="no-print">
          <Form.Item style={{ textAlign: "center" }}>
            <Space>
              <Button type="primary" htmlType="submit" className="no-print">
                Lưu thông tin khám bệnh
              </Button>
              <Button
                icon={<DownloadOutlined />}
                onClick={handleDownloadPDF}
                className="no-print"
              >
                Tải PDF
              </Button>
            </Space>
          </Form.Item>
        </div>
      </Form>
    </div>
  );
};

export default MedicalReport;
