import { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
// import EmojiPicker from "emoji-picker-react";
import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";
import { init } from "emoji-mart";
import { Download } from "lucide-react";

import { format } from "timeago.js";

import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "./Chat.css";
import { uploadFile } from "../../../services/upload.api";
import { getUserById } from "../../../services/user.api";
import { fetchMessages, saveMessage } from "../../../services/chatMessage.api";

const Chat = () => {
  const [searchParams] = useSearchParams();
  const appointmentId = searchParams.get("appointmentId");
  const patientId = searchParams.get("patientId");
  const doctorId = searchParams.get("doctorId");
  const currentUserID = searchParams.get("currentUserID");
  const currentUserRole = searchParams.get("currentRole");

  const [currentUserData, setCurrentUserData] = useState(null);
  const [receiverUserData, setReceiverUserData] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [text, setText] = useState("");
  const [img, setImg] = useState({ file: null, url: "" });
  const [emojiOpen, setEmojiOpen] = useState(false);

  console.log(currentUserRole);
  // Lấy thông tin người dùng
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (currentUserRole === "KhachHang") {
          const currentUser = await getUserById(currentUserID);
          const receiverUser = await getUserById(doctorId);
          setCurrentUserData(currentUser.data);
          setReceiverUserData(receiverUser.data);
        } else if (currentUserRole === "BacSi") {
          const currentUser = await getUserById(currentUserID);
          const receiverUser = await getUserById(patientId);
          setCurrentUserData(currentUser.data);
          setReceiverUserData(receiverUser.data);
        }
      } catch (error) {
        console.error("Lỗi khi fetch người dùng:", error);
      }
    };

    fetchData();
  }, [currentUserID, currentUserRole, doctorId, patientId]);

  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = io("http://localhost:8080", {
      transports: ["websocket"],
    });

    if (currentUserID) {
      socketRef.current.emit("addUser", currentUserID);
    }

    socketRef.current.on("receiveMessage", (message) => {
      setChatMessages((prev) => [...prev, message]);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [currentUserID]);

  useEffect(() => {
    const getMessages = async () => {
      try {
        const res = await fetchMessages(doctorId, patientId);
        console.log("Fetched messages:", res);

        // Vì API trả về thẳng mảng nên check trực tiếp res
        if (Array.isArray(res)) {
          const formatMessage = (msg) => {
            const isImage = msg.message_type === "image";
            const isFile = msg.message_type === "file";

            return {
              senderId: msg.sender_id || msg.senderId,
              text: msg.content || msg.text,
              img: isImage ? msg.file_url || msg.img : null,
              file_url: isFile ? msg.file_url || msg.file_url : null,
              createdAt: msg.timestamp || msg.createdAt,
              role: msg.role,
            };
          };

          const formattedMessages = res.map(formatMessage);
          setChatMessages(formattedMessages);
          console.log("Tin nhắn đã được cập nhật:", formattedMessages);
        } else {
          console.warn("Không lấy được tin nhắn từ API");
        }
      } catch (err) {
        console.error("Lỗi khi lấy tin nhắn:", err);
      }
    };

    if (doctorId && patientId) {
      getMessages();
    }
  }, [doctorId, patientId]);

  const messageEndRef = useRef(null);
  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollTop = messageEndRef.current.scrollHeight;
    }
  }, [chatMessages]);

  useEffect(() => {
    init({ data });
  }, []);

  /** ==========================
   * Hàm gửi tin nhắn (text / file / image)
   ========================== */
  const sendMessage = async (options = {}) => {
    const now = new Date().toISOString();
    const receiverId = currentUserRole === "KhachHang" ? doctorId : patientId;

    // Dữ liệu mặc định
    let messageContent = {
      appointment_id: appointmentId,
      sender_id: currentUserID,
      role: currentUserRole,
      content: text || "",
      file_url: null,
      message_type: "text",
      timestamp: now,
    };

    let socketPayload = {
      senderId: currentUserID,
      receiverId,
      text: text || null,
      img: null,
      file_url: null,
      createdAt: now,
      role: currentUserRole,
    };

    try {
      // Nếu có file thì upload
      if (options.file) {
        const res = await uploadFile(options.file);
        console.log("Kết quả upload:", res);
        const uploadedPath = res.data?.path;
        if (!uploadedPath) throw new Error("Lỗi upload file");

        const isImage = /^image\//.test(options.file.type);
        const fileUrl = `/public/images/upload/${uploadedPath}`;

        messageContent.file_url = fileUrl;
        messageContent.message_type = isImage ? "image" : "file";
        if (!text) messageContent.content = options.file.name;

        socketPayload.img = isImage ? fileUrl : null;
        socketPayload.file_url = !isImage ? fileUrl : null; // <-- file_url chỉ dùng cho file
        socketPayload.text = text || options.file.name;
      }

      // Emit qua socket
      socketRef.current.emit("sendMessage", socketPayload);
      setChatMessages((prev) => [...prev, socketPayload]);

      // Reset input
      setText("");
      setImg({ file: null, url: "" });
      setEmojiOpen(false);

      // Lưu vào DB
      const saveRes = await saveMessage(messageContent);
      if (!saveRes.success) throw new Error(saveRes.error || "Lỗi lưu DB");
    } catch (err) {
      console.error("Lỗi gửi/lưu tin nhắn:", err);
    }
  };

  /** ==========================
   * Gửi text
   ========================== */
  const handleSendMessage = () => {
    if (text.trim() !== "" || img.file) {
      sendMessage({ file: img.file });
    }
  };

  /** ==========================
   * Gửi file/ảnh từ input
   ========================== */
  const handleImg = (e, type) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const isImage = /^image\//.test(selectedFile.type);
    if (type === "image" && !isImage) {
      alert("Chỉ được chọn file ảnh!");
      return;
    }
    if (type === "file" && isImage) {
      alert("Chỉ được chọn file tài liệu!");
      return;
    }

    setImg({
      file: selectedFile,
      url: isImage ? URL.createObjectURL(selectedFile) : "",
    });

    // Gửi trực tiếp file
    sendMessage({ file: selectedFile });
  };

  const handleEmoji = (emoji) => {
    setText((prev) => prev + emoji.native);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const avatarUrl = (user) => {
    if (!user || !user.avatar) return "/assets/images/chat-icon/avatar.png";
    return `${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${
      user.avatar
    }`;
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {!receiverUserData ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ duration: 0.01, ease: [0.17, 0.67, 0.83, 0.67] }}
            className="chat"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              flexDirection: "column",
            }}
          >
            <img
              src="/assets/images/logo/healio_logo.png"
              alt="Loading"
              style={{
                width: 120,
                height: 120,
                borderRadius: "50%",
                objectFit: "cover",
                marginBottom: 20,
              }}
            />
            <p style={{ fontSize: "16px", color: "#fffbfbff" }}>
              Chào mừng bạn đến với phòng khám Healio
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="chat"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.01, ease: [0.17, 0.67, 0.83, 0.67] }}
            className="chat"
          >
            <div className="top">
              <div className="user">
                <img src={avatarUrl(receiverUserData)} alt="" />
                <div className="texts">
                  <span>{receiverUserData?.fullName || "Người dùng"}</span>
                  <p>Đang trò chuyện</p>
                </div>
              </div>
              <div className="icons">
                <div className="icon-wrapper">
                  <img
                    style={{
                      transform: "rotate(-90deg)",
                      cursor: "pointer",
                    }}
                    src="/assets/images/chat-icon/video.png"
                    alt="video"
                    onClick={() => {
                      if (
                        !appointmentId ||
                        !patientId ||
                        !doctorId ||
                        !currentUserID ||
                        !currentUserRole
                      )
                        return;

                      const url = `http://localhost:3001/doctor/video-call?appointmentId=${appointmentId}&patientId=${patientId}&doctorId=${doctorId}&currentUserID=${currentUserID}&currentRole=${currentUserRole}`;
                      window.open(url, "_blank");
                    }}
                  />
                </div>
              </div>
            </div>

            <div
              className="center"
              ref={messageEndRef}
              style={{ overflowY: "auto", flex: 1, overflowX: "hidden" }}
            >
              {chatMessages.map((msg, index) => {
                const isOwn = msg.senderId === currentUserID;
                const fileName = decodeURIComponent(
                  msg.text || msg.file_url?.split("/").pop()
                );

                return (
                  <div
                    key={index}
                    className={isOwn ? "message own" : "message other"}
                  >
                    <div className="texts">
                      {(() => {
                        if (msg.img) {
                          return (
                            <img
                              src={
                                msg.img.startsWith("http")
                                  ? msg.img
                                  : import.meta.env.VITE_BACKEND_URL + msg.img
                              }
                              alt="chat-img"
                              className="chat-image"
                              style={{
                                maxWidth: "200px",
                                borderRadius: "8px",
                                alignSelf: isOwn ? "flex-end" : "flex-start",
                              }}
                            />
                          );
                        } else if (msg.file_url) {
                          return (
                            <div
                              className="file-message"
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                              }}
                            >
                              <span
                                style={{
                                  wordBreak: "break-word",
                                  color: "#007bff",
                                }}
                              >
                                📎 {fileName}
                              </span>
                              <a
                                href={
                                  import.meta.env.VITE_BACKEND_URL +
                                  msg.file_url
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                                title="Tải xuống"
                              >
                                <Download size={18} />
                              </a>
                            </div>
                          );
                        } else if (msg.text) {
                          return (
                            <span
                              style={{
                                padding: 8,
                                backgroundColor: isOwn
                                  ? "#dcf8c6"
                                  : "rgba(255, 255, 255, 1)",
                                borderRadius: "8px",
                              }}
                            >
                              {msg.text}
                            </span>
                          );
                        } else {
                          return null;
                        }
                      })()}
                      <span style={{ marginTop: 8, fontSize: 13 }}>
                        {format(msg.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bottom">
              <div className="icons">
                <label htmlFor="img-upload">
                  <img
                    src="/assets/images/chat-icon/img.png"
                    alt="upload-image"
                    title="Gửi ảnh"
                  />
                </label>
                <input
                  type="file"
                  id="img-upload"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => handleImg(e, "image")}
                />

                <label htmlFor="file-upload">
                  <img
                    src="/assets/images/chat-icon/attach_file_24dp_FFFF.png"
                    alt="upload-file"
                    title="Gửi file"
                  />
                </label>
                <input
                  type="file"
                  id="file-upload"
                  style={{ display: "none" }}
                  onChange={(e) => handleImg(e, "file")}
                />
              </div>
              <input
                type="text"
                placeholder="Nhập tin nhắn..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                style={{ height: "40px", flex: 1, padding: "0 10px" }}
              />
              <div className="emoji-wrapper">
                <img
                  src="/assets/images/chat-icon/emoji.png"
                  alt="emoji"
                  onClick={() => setEmojiOpen((prev) => !prev)}
                  className="emoji-icon"
                />
                {emojiOpen && (
                  <div className="emoji-picker-container">
                    <Picker
                      data={data}
                      onEmojiSelect={handleEmoji}
                      theme="light"
                      perLine={8}
                      navPosition="top"
                      previewPosition="none"
                    />
                  </div>
                )}
              </div>
              <button className="sendButton" onClick={handleSendMessage}>
                Gửi
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chat;
