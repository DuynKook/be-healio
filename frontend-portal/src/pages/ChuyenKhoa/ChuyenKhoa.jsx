// ChuyenKhoa.jsx
import React, { useEffect, useState } from "react";
import { Card, Row, Col, Divider } from "antd";
import { useNavigate } from "react-router-dom";
import { AppstoreOutlined, MedicineBoxOutlined } from "@ant-design/icons";
import { fetchAllDepartments } from "../../services/medicalSpecialty.api";
import BreadcrumbCustom from "components/Breadcum/BreadcrumbCustom";
import SpecialtyCard from "components/Shapes/SpecialtyCard";
import CardSkeleton from "components/Skeletons/CardSkeleton";
import "./ChuyenKhoa.scss";
import "../BodyHomePage/bodyHomePage.scss";

const ChuyenKhoa = () => {
  const [listDepartments, setListDepartments] = useState([]);
  const [loadingCard, setLoadingCard] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoadingCard(true);
    fetchAllDepartments()
      .then((res) => {
        console.log("Departments data:", res?.data);
        setListDepartments(res?.data);
        setLoadingCard(false);
      })
      .catch((err) => {
        console.error("Lỗi khi lấy tên khoa:", err);
        setLoadingCard(false);
      });
  }, []);

  const formatDepartments = (data) => {
    if (!Array.isArray(data)) return [];
    return data.map((item) => {
      const id = item._id;
      const image = item.image;
      const name = item.fullName || item.name || "Chuyên khoa";
      const description = item.description || "Không có mô tả";

      const src = image
        ? `${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${image}`
        : "https://via.placeholder.com/200x200?text=No+Image";

      return {
        id,
        src,
        txtP: name,
        txtB: description,
      };
    });
  };

  const handleRedirect = (id) => {
    navigate(`/chuyen-khoa/${id}`);
  };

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

      <Row justify="center" style={{ marginTop: "30px" }}>
        <Col xs={22} sm={20} md={16}>
          <BreadcrumbCustom
            items={[
              {
                title: "Đặt khám",
                icon: <MedicineBoxOutlined />,
              },
              {
                title: "Chuyên khoa",
                icon: <AppstoreOutlined />,
              },
            ]}
          />
        </Col>
      </Row>

      <Divider style={{ margin: "16px 100px" }} />

      <section className="chuyen-khoa-section">
        <div className="container">
          {loadingCard ? (
            <CardSkeleton count={5} />
          ) : (
            <Row gutter={[16, 24]}>
              {formatDepartments(listDepartments).map((item) => (
                <Col key={item.id} xs={24} sm={12} md={8} lg={6}>
                  {" "}
                  {/* sl={4} */}
                  <SpecialtyCard
                    imageSrc={item.src}
                    alt={item.txtP || "Ảnh chuyên khoa"}
                    title={item.txtP}
                    description={item.txtB}
                    onClick={() => handleRedirect(item.id)}
                    type="doctor"
                  />
                </Col>
              ))}
            </Row>
          )}
        </div>
      </section>
    </>
  );
};

export default ChuyenKhoa;
