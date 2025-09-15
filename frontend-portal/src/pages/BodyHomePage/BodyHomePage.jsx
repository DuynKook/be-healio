import { Avatar, Col, Row } from "antd";
import "./bodyHomePage.scss";
import "../../components/Shapes/DoctorCard.scss";
import { useEffect, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import AOS from "aos";
import "aos/dist/aos.css";

import {
  FaClinicMedical,
  FaBrain,
  FaClock,
  FaUserMd,
  FaLaptopMedical,
  FaWallet,
} from "react-icons/fa";

import { FaSearch, FaCalendarAlt, FaRegComments } from "react-icons/fa";
import { GiFruitBowl } from "react-icons/gi";
import { MdEventAvailable } from "react-icons/md";

// import {
//   fetchAllDepartments,
//   fetchAllDoctor,
//   fetchAllArticles,
//   handleSearchOption,
// } from "services/patient/patient.services";
import { fetchAllDepartments } from "../../services/medicalSpecialty.api";
import { fetchAllDoctor } from "../../services/user.api";
import { fetchAllArticles } from "../../services/article.api";
import { useNavigate } from "react-router-dom";
import SpecialtyCard from "components/Shapes/SpecialtyCard";
import ServiceCard from "components/Shapes/ServiceCard";
import DoctorCard from "components/Shapes/DoctorCard";
import ArticleCard from "components/Shapes/ArticleCard";
import CardSkeleton from "components/Skeletons/CardSkeleton";
import SearchComponent from "components/SearchComponent/SearchComponent";
import HeroBanner from "components/HeroBanner/HeroBanner";

const BodyHomePage = () => {
  const [dataChuyenKhoa, setDataChuyenKhoa] = useState([]);
  const [dataBacSi, setDataBacSi] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loadingCard, setLoadingCard] = useState(true);
  const [searchResults, setSearchResults] = useState({
    doctors: [],
    departments: [],
    articles: [],
  });
  const [hasSearched, setHasSearched] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    AOS.init({
      duration: 1500,
      easing: "ease-in-out",
      once: false, // Cho phép tái chạy khi cuộn lên
      mirror: true, // Cho phép effect chạy khi cuộn ngược lên
    });
  }, []);

  useEffect(() => {
    const fetchAllData = async () => {
      setLoadingCard(true);
      try {
        const [resDepartments, resDoctors, resArticles] = await Promise.all([
          fetchAllDepartments(),
          fetchAllDoctor(),
          fetchAllArticles(),
        ]);

        if (resDepartments.data) setDataChuyenKhoa(resDepartments.data);
        if (resDoctors.data) setDataBacSi(resDoctors.data);
        if (resArticles.data) setArticles(resArticles.data);
      } catch (error) {
        console.error("Lỗi khi load dữ liệu:", error);
      } finally {
        setLoadingCard(false);
      }
    };

    fetchAllData();
  }, []);

  const services = [
    {
      icon: <FaClinicMedical size={40} color="blue" />,
      txtP: "Đặt lịch khám (tại bệnh viện hoặc trực tuyến)",
      redirect: "/chuyen-khoa-kham",
    },
    // {
    //   icon: <FiVideo size={40} color="blue" />,
    //   txtP: "Đặt khám trực tuyến",
    //   redirect: "/chuyen-khoa-kham",
    // },
    {
      icon: <FaBrain size={40} color="blue" />,
      txtP: "Tư vấn tâm lý trực tuyến",
      redirect: "/user/tu-van-tam-ly",
    },
    {
      icon: <GiFruitBowl size={40} color="blue" />,
      txtP: "Tư vấn dinh dưỡng trực tuyến",
      redirect: "/user/tu-van-dinh-duong",
    },
  ];

  const formatItems = (data, type) => {
    if (!Array.isArray(data)) return [];

    return data.map((item) => {
      const isDoctor = type === "doctor";
      const id = item._id;
      const image = isDoctor ? item.avatar : item.image;
      const name = isDoctor ? item.fullName : item.name;
      const description = isDoctor
        ? item.departmentId?.[0]?.name || "Chuyên khoa chưa rõ"
        : item.description;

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

  const formatArticles = (data) => {
    if (!Array.isArray(data)) return [];

    return data.map((item) => ({
      ...item,
      thumbnail: item.thumbnail?.startsWith("http")
        ? item.thumbnail
        : `${import.meta.env.VITE_BACKEND_URL}/public/images/articles/${
            item.thumbnail
          }`,
    }));
  };

  const handleRedirect = (path, id, paramName) => {
    navigate(`${path}?${paramName}=${id}`);
  };

  const handleSearch = async (keyword) => {
    if (!keyword || keyword.trim() === "") {
      // Reset kết quả tìm kiếm khi input rỗng
      setSearchResults({
        doctors: [],
        departments: [],
        articles: [],
      });
      setHasSearched(false);
      return [
        {
          value: "empty-input",
          label: (
            <div style={{ color: "#999", fontStyle: "italic" }}>
              Nhập từ khoá để tìm kiếm.
            </div>
          ),
          disabled: true,
        },
      ];
    }

    try {
      const res = await handleSearchOption(keyword);
      setHasSearched(true); // Đánh dấu đã tìm kiếm
      console.log("Search results:", res.data);
      const results = res.data?.results;
      const suggestions = res.data?.suggestions || [];

      const backendURL = import.meta.env.VITE_BACKEND_URL;

      const doctorOptions = results.doctors.map((item) => ({
        value: JSON.stringify({ type: "doctor", id: item._id }),
        label: (
          <div style={{ display: "flex", alignItems: "center" }}>
            <img
              src={`${backendURL}/public/images/upload/${item.avatar}`}
              alt="avatar"
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                marginRight: 8,
                objectFit: "cover",
              }}
            />
            <div>
              <div>{item.fullName}</div>
              <small>
                {item.positionId?.length > 0
                  ? item.positionId.map((p) => p.name).join(", ")
                  : "Chức vụ"}{" "}
                -{" "}
                {item.departmentId?.length > 0
                  ? item.departmentId.map((d) => d.name).join(", ")
                  : "Chuyên khoa"}
              </small>
            </div>
          </div>
        ),
      }));

      const departmentOptions = results.departments.map((item) => ({
        value: JSON.stringify({ type: "specialty", id: item._id }),
        label: (
          <div style={{ display: "flex", alignItems: "center" }}>
            <img
              src={`${backendURL}/public/images/upload/${
                item.image || "default.png"
              }`}
              alt="specialty"
              style={{
                width: 30,
                height: 30,
                borderRadius: 4,
                marginRight: 8,
                objectFit: "cover",
              }}
            />
            <div>
              <strong>{item.name}</strong>
              {/* <div style={{ fontSize: 12 }}>
                {item.description?.slice(0, 60)}...
              </div> */}
            </div>
          </div>
        ),
      }));

      const articleOptions = results.articles.map((item) => ({
        value: JSON.stringify({ type: "article", slug: item.slug }),
        label: (
          <div style={{ display: "flex", alignItems: "center" }}>
            <img
              src={`${backendURL}/public/images/articles/${
                item.thumbnail || "default.png"
              }`}
              alt="article"
              style={{
                width: 30,
                height: 30,
                borderRadius: 4,
                marginRight: 8,
                objectFit: "cover",
              }}
            />
            <div>
              <strong>{item.title}</strong>
              <div style={{ fontSize: 12 }}>
                {item.summary?.slice(0, 60)}...
              </div>
            </div>
          </div>
        ),
      }));

      const filteredSuggestions = suggestions.filter(
        (text) => !text.toLowerCase().includes("từ khóa liên quan")
      );

      const suggestionItems = [];

      if (filteredSuggestions.length > 0) {
        suggestionItems.push({
          value: "suggestion-title",
          label: (
            <div
              style={{ fontWeight: "bold", color: "#999", cursor: "default" }}
            >
              Gợi ý từ khóa liên quan:
            </div>
          ),
          disabled: true,
        });

        suggestionItems.push(
          ...filteredSuggestions.map((text) => ({
            value: text,
            label: (
              <div style={{ fontStyle: "italic", color: "#888" }}>
                Gợi ý: {text}
              </div>
            ),
            optionMeta: { type: "suggestion", keyword: text },
          }))
        );
      }

      const allOptions = [
        ...doctorOptions,
        ...departmentOptions,
        ...articleOptions,
        ...suggestionItems,
      ];

      if (allOptions.length === 0) {
        // Trường hợp không có kết quả nào cả
        return [
          {
            value: "no-results",
            label: (
              <div style={{ color: "#999", fontStyle: "italic" }}>
                Không tìm thấy kết quả nào.
              </div>
            ),
            disabled: true,
          },
        ];
      }

      return allOptions;
    } catch (error) {
      console.error("Lỗi khi tìm kiếm:", error);
      return [
        {
          value: "error",
          label: (
            <div style={{ color: "red" }}>
              Đã xảy ra lỗi khi tìm kiếm. Vui lòng thử lại.
            </div>
          ),
          disabled: true,
        },
      ];
    }
  };

  const handleSelect = async (value, option) => {
    if (value === "suggestion-title") return;

    // Với gợi ý từ khóa thì không parse JSON
    if (option?.optionMeta?.type === "suggestion") {
      const keyword = option.optionMeta.keyword;

      try {
        const res = await handleSearchOption(keyword);
        const results = res.data.results || {};

        setSearchResults({
          doctors: results.doctors || [],
          departments: results.departments || [],
          articles: results.articles || [],
        });
      } catch (error) {
        console.error("Lỗi khi tìm kiếm từ suggestion:", error);
      }

      return;
    }

    // Các loại còn lại (doctor, specialty, article)
    try {
      const item = JSON.parse(value);
      switch (item.type) {
        case "doctor":
          return navigate(`/doctor/${item.id}`);
        case "specialty":
          return navigate(`/chuyen-khoa/${item.id}`);
        case "article":
          return navigate(`/tin-tuc/${item.slug}`);
        default:
          break;
      }
    } catch (err) {
      console.error("Error selecting option:", err);
    }
  };

  return (
    <>
      <HeroBanner />
      {/* QUICK SEARCH Ở ĐÂY */}
      <div className="quick-search-container">
        <div className="quick-search-box">
          <SearchComponent
            placeholder="Tìm kiếm chuyên khoa, bác sĩ, bài viết..."
            onSearch={handleSearch}
            onSelect={handleSelect}
          />
        </div>
      </div>

      <div className="content-wrapper">
        {/* Bác sĩ nổi bật */}
        {searchResults.doctors.length > 0 && (
          <section className="danh-cho-ban">
            <div className="ben-trong">
              <div className="section-header">
                <h2 className="section-title">Bác sĩ phù hợp</h2>
              </div>
              <Row>
                {formatItems(searchResults.doctors, "doctor").map((item) => (
                  <DoctorCard
                    imageSrc={item.src}
                    title={item.txtP}
                    description={item.txtB}
                    onClick={() => navigate(`/doctor/${item.id}`)}
                    type="doctor"
                  />
                ))}
              </Row>
            </div>
          </section>
        )}

        {/* Chuyên khoa phù hợp */}
        {searchResults.departments.length > 0 && (
          <section className="danh-cho-ban">
            <div className="ben-trong">
              <div className="section-header">
                <h2 className="section-title">Chuyên khoa phù hợp</h2>
              </div>
              <Row>
                {formatItems(searchResults.departments, "specialty").map(
                  (item) => (
                    <SpecialtyCard
                      imageSrc={item.src}
                      title={item.txtP}
                      description={item.txtB}
                      onClick={() =>
                        navigate(`/chuyen-khoa/${item.id}`, {
                          state: { specialtyId: item.id },
                        })
                      }
                    />
                  )
                )}
              </Row>
            </div>
          </section>
        )}

        {/* Bài viết liên quan */}
        {searchResults.articles.length > 0 && (
          <section className="danh-cho-ban">
            <div className="ben-trong">
              <div className="section-header">
                <h2 className="section-title">Bài viết phù hợp</h2>
              </div>
              <Row>
                {formatArticles(searchResults.articles).map((article) => (
                  <ArticleCard
                    article={article}
                    onClick={() => navigate(`/tin-tuc/${article.slug}`)}
                  />
                ))}
              </Row>
            </div>
          </section>
        )}

        {/* Không có kết quả */}
        {hasSearched &&
          searchResults.doctors.length === 0 &&
          searchResults.departments.length === 0 &&
          searchResults.articles.length === 0 && (
            <div className="no-search-results">
              <p>Không tìm thấy kết quả nào.</p>
            </div>
          )}
      </div>

      {/* Section giới thiệu phòng khám */}
      <section className="about-shortcut" data-aos="fade-up">
        <div className="about-content">
          {/* <div
            className="about-image"
            data-aos="zoom-in"
            style={{ padding: 0 }}
          >
            <iframe
              width="500"
              height="400"
              src="https://www.youtube.com/embed/VIDEO_ID?autoplay=1&mute=1&loop=1&playlist=VIDEO_ID"
              title="Giới thiệu phòng khám"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{
                borderRadius: "12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              }}
            ></iframe>
          </div> */}

          <img
            src="/assets/images/phong-kham.jpg"
            alt="Giới thiệu phòng khám"
            className="about-image"
            data-aos="zoom-in"
          />

          <div className="about-text" data-aos="fade-left">
            <h2>Giới thiệu về phòng khám</h2>
            <p>
              Phòng khám ABC tự hào mang đến dịch vụ y tế hiện đại, tận tâm với
              đội ngũ bác sĩ giàu kinh nghiệm và hệ thống trang thiết bị tiên
              tiến.
            </p>
            <button
              className="btn-about"
              onClick={() => navigate("/gioi-thieu")}
            >
              Tìm hiểu thêm
            </button>
          </div>
        </div>
      </section>

      <div className="content-wrapper">
        {/* --- SERVICES --- */}
        <section
          className="danh-cho-ban"
          data-aos="fade-right"
          data-aos-duration="1000"
          data-aos-easing="ease-in-out"
        >
          <div className="ben-trong">
            <Slider
              slidesToShow={Math.min(4, services.length)}
              slidesToScroll={1}
              arrows
              infinite={false}
              responsive={[
                { breakpoint: 1200, settings: { slidesToShow: 3 } },
                { breakpoint: 992, settings: { slidesToShow: 2 } },
                { breakpoint: 576, settings: { slidesToShow: 1 } },
              ]}
              className="custom-slider"
            >
              {services.map((item, index) => (
                <div key={index} className="slider-item">
                  <ServiceCard
                    icon={item.icon}
                    title={item.txtP}
                    onClick={() => navigate(item.redirect)}
                  />
                </div>
              ))}
            </Slider>
          </div>
        </section>

        {/* --- LỢI ÍCH--- */}
        <section className="danh-cho-ban loi-ich-healio" data-aos="fade-up">
          <div className="ben-trong">
            <h2 className="section-title">Lợi ích khi sử dụng Healio</h2>
            <Row gutter={16}>
              {[
                {
                  icon: <FaClock size={30} />,
                  text: "Tiết kiệm thời gian đặt khám",
                },
                {
                  icon: <FaClinicMedical size={30} />,
                  text: "Đội ngũ bác sĩ uy tín",
                },
                { icon: <FaUserMd size={30} />, text: "Đa dạng chuyên khoa" },
                {
                  icon: <FaLaptopMedical size={30} />,
                  text: "Tư vấn trực tuyến tiện lợi",
                },
              ].map((item, idx) => (
                <Col span={6} key={idx} className="benefit-item">
                  <div className="icon">{item.icon}</div>
                  <p>{item.text}</p>
                </Col>
              ))}
            </Row>
          </div>
        </section>
        {/* --- HƯỚNG DẪN BOOKING --- */}
        <section
          className="danh-cho-ban how-it-works"
          style={{
            backgroundImage: `url('/public/assets/images/Banner_2.jpg')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div className="ben-trong">
            <h2 className="section-title">Hướng dẫn đặt lịch khám</h2>
            <Row gutter={16}>
              {[
                {
                  icon: <FaSearch size={40} color="#0A69A3" />,
                  text: "Bước 1: Tìm kiếm chuyên khoa hoặc bác sĩ",
                },
                {
                  icon: <FaCalendarAlt size={40} color="#0A69A3" />,
                  text: "Bước 2: Chọn ngày khám và khung giờ phù hợp",
                },
                {
                  icon: <FaWallet size={40} color="#0A69A3" />,
                  text: "Bước 3: Thanh toán (online hoặc tiền mặt)",
                },
                {
                  icon: <MdEventAvailable size={40} color="#0A69A3" />,
                  text: "Bước 4: Khám đúng hẹn và nhận kết quả",
                },
              ].map((step, idx) => (
                <Col
                  key={idx}
                  xs={24}
                  sm={12}
                  md={12}
                  lg={6}
                  data-aos="zoom-in-up"
                  data-aos-duration="1000"
                  data-aos-easing="ease-in-out"
                  data-aos-delay={idx * 100}
                >
                  <div className="how-step" data-step={idx + 1}>
                    <div className="icon">{step.icon}</div>
                    <p>{step.text}</p>
                  </div>
                </Col>
              ))}
            </Row>
          </div>
        </section>

        {/* --- CHUYÊN KHOA --- */}
        <section
          className="danh-cho-ban"
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-easing="ease-in-out"
        >
          <div className="ben-trong">
            <div className="section-header">
              <h2 className="section-title">Chuyên khoa</h2>
              <button
                className="see-more-btn"
                onClick={() => navigate("/chuyen-khoa-kham")}
              >
                Xem thêm
              </button>
            </div>
            <Slider
              slidesToShow={Math.min(4, dataChuyenKhoa.length)}
              slidesToScroll={1}
              arrows
              infinite={false}
              responsive={[
                { breakpoint: 1200, settings: { slidesToShow: 3 } },
                { breakpoint: 992, settings: { slidesToShow: 2 } },
                { breakpoint: 576, settings: { slidesToShow: 1 } },
              ]}
              className="custom-slider"
            >
              {loadingCard ? (
                <CardSkeleton count={4} />
              ) : (
                formatItems(dataChuyenKhoa, "specialty").map((item) => (
                  <div key={item.id} className="slider-item">
                    <SpecialtyCard
                      imageSrc={item.src}
                      title={item.txtP}
                      description={item.txtB}
                      onClick={() =>
                        navigate(`/chuyen-khoa/${item.id}`, {
                          state: { specialtyId: item.id },
                        })
                      }
                    />
                  </div>
                ))
              )}
            </Slider>
          </div>
        </section>

        {/* --- BÁC SĨ --- */}
        <section
          className="danh-cho-ban"
          style={{
            backgroundImage: `url('/public/assets/images/Banner_2.jpg')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div
            className="ben-trong"
            data-aos="fade-left"
            data-aos-duration="1000"
            data-aos-easing="ease-in-out"
          >
            <div className="section-header">
              <h2 className="section-title">Bác sĩ nổi bật</h2>
              <button
                className="see-more-btn"
                onClick={() => navigate("/doctor")}
              >
                Xem thêm
              </button>
            </div>
            <Slider
              slidesToShow={Math.min(3, dataBacSi.length)}
              slidesToScroll={1}
              arrows
              infinite={false}
              responsive={[
                { breakpoint: 1200, settings: { slidesToShow: 3 } },
                { breakpoint: 992, settings: { slidesToShow: 2 } },
                { breakpoint: 576, settings: { slidesToShow: 1 } },
              ]}
              className="custom-slider"
            >
              {loadingCard ? (
                <CardSkeleton count={3} />
              ) : (
                formatItems(dataBacSi, "doctor").map((item) => (
                  <div key={item.id} className="slider-item">
                    <DoctorCard
                      key={item.id}
                      imageSrc={item.src}
                      title={item.txtP}
                      description={item.txtB}
                      onClick={() => navigate(`/doctor/${item.id}`)}
                      type="doctor"
                    />
                  </div>
                ))
              )}
            </Slider>
          </div>
        </section>

        {/* --- BÀI VIẾT --- */}
        <section
          className="danh-cho-ban"
          data-aos="flip-up"
          data-aos-duration="1000"
          data-aos-easing="ease-in-out"
        >
          <div className="ben-trong">
            <div className="section-header">
              <h2 className="section-title">Bài viết nổi bật</h2>
              <button
                className="see-more-btn"
                onClick={() => navigate("/tin-tuc")}
              >
                Xem thêm
              </button>
            </div>
            <Slider
              slidesToShow={Math.min(3, articles.length)}
              slidesToScroll={1}
              arrows
              infinite={false}
              responsive={[
                { breakpoint: 1200, settings: { slidesToShow: 3 } },
                { breakpoint: 992, settings: { slidesToShow: 2 } },
                { breakpoint: 576, settings: { slidesToShow: 1 } },
              ]}
              className="custom-slider"
            >
              {loadingCard ? (
                <CardSkeleton count={3} />
              ) : (
                formatArticles(articles).map((article) => (
                  <div key={article._id} className="slider-item">
                    <ArticleCard
                      article={article}
                      onClick={() => navigate(`/tin-tuc/${article.slug}`)}
                    />
                  </div>
                ))
              )}
            </Slider>
          </div>
        </section>
        {/* --- TESTIMONIALS --- */}
        <section
          className="danh-cho-ban testimonials"
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-easing="ease-in-out"
        >
          <div className="ben-trong">
            <h2 className="section-title">Cảm nhận từ bệnh nhân</h2>
            <div className="testimonial-slider">
              <Slider slidesToShow={1} arrows dots infinite>
                {[
                  {
                    name: "Nguyễn Văn A",
                    feedback: "Dịch vụ rất tốt, bác sĩ tư vấn nhiệt tình.",
                  },
                  {
                    name: "Trần Thị B",
                    feedback: "Đặt lịch nhanh chóng, khám chữa chu đáo.",
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="testimonial-card"
                    data-aos="fade-in"
                  >
                    <p>"{item.feedback}"</p>
                    <Avatar
                      src={`/public/assets/images/user${idx + 1}.jpg`}
                      size={80}
                      shape="circle"
                      alt="Avatar"
                    />
                    <h4>- {item.name}</h4>
                  </div>
                ))}
              </Slider>
            </div>
          </div>
        </section>

        {/* --- CTA SECTION --- */}
        <section
          className="danh-cho-ban cta-section"
          data-aos="zoom-in"
          style={{
            backgroundImage: `url('/public/assets/images/slide-5.jpg')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div className="cta-box">
            <h2>Bắt đầu hành trình chăm sóc sức khỏe ngay hôm nay</h2>
            <button onClick={() => navigate("/chuyen-khoa-kham")}>
              Đặt khám ngay
            </button>
          </div>
        </section>
      </div>
    </>
  );
};

export default BodyHomePage;
