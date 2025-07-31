import { useEffect, useState } from "react";
import { Card, Col, Row, Typography, Table, Tabs, Image, Divider } from "antd";
import { fetchPriceList } from "services/patient/patient.services";
import BreadcrumbCustom from "../../components/Breadcum/BreadcrumbCustom";
import { FileTextOutlined } from "@ant-design/icons";
const { Title, Text } = Typography;

const BangGia = () => {
  const [priceList, setPriceList] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await fetchPriceList();
        setPriceList(data || []);
      } catch (error) {
        console.error("Lỗi khi lấy danh sách giá:", error);
      }
    })();
  }, []);

  //  Gom theo chuyên khoa (group by departmentId)
  const grouped = priceList.reduce((acc, item) => {
    const depId = item.departmentId._id;
    if (!acc[depId]) {
      acc[depId] = {
        name: item.departmentId.name,
        image: item.departmentId.image,
        items: [],
      };
    }
    acc[depId].items.push(item);
    return acc;
  }, {});

  const columns = [
    {
      title: "Loại khám",
      dataIndex: "examinationType",
      render: (type) =>
        type === "ONLINE" ? "Khám Trực tuyến" : "Khám Trực tiếp",
      width: 150,
      align: "center",
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      width: 500,
      align: "center",
    },
    {
      title: "Giá khám",
      dataIndex: "price",
      render: (price) => `${price.toLocaleString()}₫`,
      width: 100,
      align: "center",
    },
  ];

  return (
    <>
      <div
        className="banner-section"
        style={{
          backgroundImage: `url('/public/assets/images/Banner_2.jpg')`,
        }}
      >
        <Row justify="center" align="middle" className="banner-row">
          <Col xs={24} md={12} className="banner-text">
            <div className="banner-box">
              <h2>ĐẶT KHÁM THEO BÁC SĨ</h2>
              <ul>
                <li>
                  Chủ động chọn bác sĩ tin tưởng, đặt càng sớm, càng dễ có số
                  thứ tự thấp
                </li>
                <li>
                  Đặt khám theo giờ, không cần chờ lấy số, thanh toán online
                  tiện lợi
                </li>
                <li>Được hoàn phí khám nếu hủy phiếu</li>
                <li>Chính sách hoàn tiền khi đặt lịch trên Medpro</li>
              </ul>
            </div>
          </Col>
          <Col xs={0} md={12} className="banner-image">
            <img
              src="/public/assets/images/banner_1-removebg-preview.png"
              alt="Doctors"
            />
          </Col>
        </Row>
      </div>
      <Row justify="center" style={{ marginTop: 24 }}>
        <Col xs={24} sm={22} md={20} lg={16}>
          <BreadcrumbCustom
            items={[
              {
                title: "Bảng giá khám",
                icon: <FileTextOutlined />,
              },
            ]}
          />
        </Col>
      </Row>
      <Divider style={{ margin: "16px 0" }} />
      <div className="container mx-auto px-4 py-6">
        <div
          style={{ margin: "40px", alignItems: "center", textAlign: "center" }}
        >
          <Title level={3} style={{ color: "#093b7b", marginBottom: 20 }}>
            CHI TIẾT BẢNG GIÁ THEO TỪNG CHUYÊN KHOA
          </Title>

          <Row gutter={[24, 24]}>
            {Object.entries(grouped).map(([id, group]) => (
              <Col xs={24} md={12} key={id}>
                <Card
                  hoverable
                  title={
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <Image
                        src={`${
                          import.meta.env.VITE_BACKEND_URL
                        }/public/images/upload/${group.image}`}
                        alt={group.name}
                        width={100}
                        height={60}
                        preview={false}
                        style={{ borderRadius: 8 }}
                      />
                      <span style={{ paddingLeft: "10px" }}>{group.name}</span>
                    </div>
                  }
                  style={{ borderRadius: 12, margin: "10px" }}
                >
                  <Table
                    dataSource={group.items}
                    columns={columns}
                    pagination={false}
                    rowKey="_id"
                    size="small"
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>
    </>
  );
};

export default BangGia;
