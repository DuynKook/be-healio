import { useState, useEffect, useRef } from "react";
import { FiSend, FiSmile, FiX, FiMessageCircle } from "react-icons/fi";
import axios from "axios";
import logo from "../../../public/assets/images/healio_logo-removebg-preview.png";

const ChatBotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  // Scroll to bottom
  const chatEndRef = useRef(null);
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(scrollToBottom, [messages]);

  // Tạo hoặc lấy guestId
  const guestId = (() => {
    let id = localStorage.getItem("guestId");
    if (!id) {
      id = `guest_${Date.now()}`;
      localStorage.setItem("guestId", id);
    }
    return id;
  })();

  const quickReplies = [
    "Cách đặt lịch khám bệnh",
    "Tìm bác sĩ theo chuyên khoa",
    "Hướng dẫn thanh toán khám trực tuyến",
    "Quy trình khám bệnh trực tuyến",
    "Thông tin về bác sĩ và lịch làm việc",
  ];

  // Lấy lịch sử chat khi mở widget
  useEffect(() => {
    if (isOpen) {
      axios
        .get(`http://localhost:8080/api/chatbot/history/${guestId}`)
        .then((res) => {
          const mappedHistory = res.data.map((h) => ({
            role: h.role === "assistant" ? "bot" : h.role,
            message: h.text,
          }));
          setMessages(mappedHistory);
        })
        .catch(() =>
          setMessages([{ role: "bot", message: "⚠️ Không tải được lịch sử." }])
        );
    }
  }, [isOpen, guestId]);

  const handleSend = async (msg) => {
    const userMessage = msg || input.trim();
    if (!userMessage) return;

    const newMessages = [...messages, { role: "user", message: userMessage }];
    setMessages(newMessages);
    setInput("");

    try {
      const res = await axios.post("http://localhost:8080/api/chatbot/chat", {
        userId: guestId,
        message: userMessage,
      });

      const { history } = res.data;

      const mappedHistory = history.map((h) => ({
        role: h.role === "assistant" ? "bot" : h.role,
        message: h.text,
      }));

      setMessages(mappedHistory);
    } catch (err) {
      setMessages([
        ...newMessages,
        { role: "bot", message: "⚠️ Lỗi khi gọi chatbot API." },
      ]);
    }
  };

  return (
    <>
      {/* Nút mở/đóng */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "fixed",
          bottom: "25px",
          right: "35px",
          backgroundColor: "#278DCA",
          color: "white",
          border: "none",
          borderRadius: "50%",
          width: "50px",
          height: "50px",
          cursor: "pointer",
          boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.3)",
          zIndex: 999999,
          fontSize: "22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {isOpen ? <FiX /> : <FiMessageCircle />}
      </button>

      {/* Hộp chat */}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            bottom: "90px",
            right: "30px",
            width: "350px",
            height: "460px",
            backgroundColor: "white",
            borderRadius: "12px",
            boxShadow: "0px 6px 18px rgba(0,0,0,0.2)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            zIndex: 999999,
          }}
        >
          {/* Header */}
          <div
            style={{
              backgroundColor: "#278DCA",
              color: "white",
              padding: "12px",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative", // để dễ canh nút X
            }}
          >
            {/* Bên trái */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                whiteSpace: "nowrap",
              }}
            >
              <img
                src={logo}
                alt="Bot"
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  backgroundColor: "#fff",
                }}
              />
              <span>Hệ thống Healio!</span>
            </div>
            {/* Bên phải: nút X */}
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "white",
                cursor: "pointer",
                fontSize: "25px",
                position: "absolute",
                right: "-150px", // canh sát góc phải
                top: "50%",
                transform: "translateY(-50%)", // canh giữa theo chiều dọc
              }}
            >
              <FiX />
            </button>
          </div>

          {/* Nội dung chat */}
          <div style={{ flex: 1, padding: "12px", overflowY: "auto" }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                  margin: "8px 0",
                  gap: "8px",
                }}
              >
                {/* Avatar hệ thống */}
                {m.role === "bot" && (
                  <div
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      backgroundColor: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={logo}
                      alt="Logo hệ thống"
                      style={{
                        width: "20px",
                        height: "20px",
                        objectFit: "cover",
                        borderRadius: "50%",
                      }}
                    />
                  </div>
                )}

                {/* Tin nhắn */}
                <span
                  style={{
                    display: "inline-block",
                    background: m.role === "user" ? "#e6f7ff" : "#f5f5f5",
                    padding: "8px 12px",
                    borderRadius: "15px",
                    maxWidth: "80%",
                    wordWrap: "break-word",
                  }}
                >
                  {m.message}
                </span>

                {/* Avatar người dùng (nếu muốn, hiện tại bỏ trống) */}
                {m.role === "user" && (
                  <div style={{ width: "28px", height: "28px" }} />
                )}
              </div>
            ))}

            <div ref={chatEndRef} />

            {/* Quick replies */}
            <div
              style={{
                marginTop: "8px",
                display: "flex",
                flexWrap: "wrap",
                gap: "6px",
              }}
            >
              {quickReplies.map((qr, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(qr)}
                  style={{
                    border: "1px solid #278DCA",
                    background: "white",
                    color: "#278DCA",
                    borderRadius: "20px",
                    padding: "6px 12px",
                    cursor: "pointer",
                    fontSize: "13px",
                  }}
                >
                  {qr}
                </button>
              ))}
            </div>
          </div>

          {/* Thanh nhập */}
          <div
            style={{
              borderTop: "1px solid #eee",
              padding: "10px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "#fff",
            }}
          >
            {/* Emoji */}
            <FiSmile size={22} style={{ cursor: "pointer", color: "#888" }} />

            {/* Ô nhập + nút gửi */}
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                background: "#fff",
                borderRadius: "20px",
                gap: "8px", // tạo khoảng cách giữa input và nút gửi
              }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Nhập tin nhắn..."
                style={{
                  flex: 1,
                  border: "1px solid #ccc",
                  outline: "none",
                  background: "#f5f5f5",
                  fontSize: "14px",
                  padding: "8px 12px",
                  borderRadius: "20px",
                }}
              />
              <button
                onClick={() => handleSend()}
                style={{
                  background: "#278DCA",
                  border: "none",
                  borderRadius: "50%",
                  width: "38px",
                  height: "38px",
                  cursor: "pointer",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FiSend size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBotWidget;
