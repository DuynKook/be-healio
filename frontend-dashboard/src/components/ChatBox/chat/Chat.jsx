import { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";
import { init } from "emoji-mart";
import { Download } from "lucide-react";
import { format } from "timeago.js";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "./Chat.css";
import { getUserById } from "services/user.api";
import {
  createConversation,
  fetchMessages,
  saveMessage,
  uploadFile,
} from "services/chatMessage.api";

const Chat = () => {
  const [searchParams] = useSearchParams();
  const senderID = searchParams.get("senderID");
  const receiverID = searchParams.get("receiverID");
  const urlConversationId = searchParams.get("conversationId");
  console.log("URL Conversation ID:", urlConversationId);

  const [conversationId, setConversationId] = useState(
    urlConversationId || null
  );
  const [senderUserData, setSenderUserData] = useState(null);
  const [receiverUserData, setReceiverUserData] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [text, setText] = useState("");
  const [img, setImg] = useState({ file: null, url: "" });
  const [emojiOpen, setEmojiOpen] = useState(false);

  const socketRef = useRef(null);
  const messageEndRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (senderID) {
          const resCurrent = await getUserById(senderID);
          setSenderUserData(resCurrent.data);
        }
        if (receiverID) {
          const resReceiver = await getUserById(receiverID);
          setReceiverUserData(resReceiver.data);
        }
      } catch (err) {
        console.error("Lỗi khi lấy thông tin người dùng:", err);
      }
    };
    fetchData();
  }, [senderID, receiverID]);

  useEffect(() => {
    const initConversation = async () => {
      if (!senderID || !receiverID) return;

      try {
        let convId = urlConversationId;

        if (!convId) {
          const res = await createConversation(senderID, receiverID);
          convId = res?.data?._id;
          setConversationId(convId);
        }

        if (convId) {
          setConversationId(convId);
          const msgRes = await fetchMessages(convId);
          console.log("Fetched messages:", msgRes);
          setChatMessages(
            msgRes?.data?.map((msg) => ({
              senderId: msg.sender_id,
              receiverId: msg.receiver_id,
              text: msg.content || "",
              img: msg.message_type === "image" ? msg.file_url : null,
              file_url: msg.message_type === "file" ? msg.file_url : null,
              createdAt: msg.timestamp,
            })) || []
          );
        }
      } catch (err) {
        console.error("Lỗi initConversation:", err);
      }
    };

    initConversation();
  }, [senderID, receiverID, urlConversationId]);

  useEffect(() => {
    socketRef.current = io("http://localhost:8080", {
      transports: ["websocket"],
    });

    if (senderID) {
      socketRef.current.emit("addUser", senderID);
    }

    socketRef.current.on("receiveMessage", (message) => {
      const formatted = {
        senderId: message.senderId,
        receiverId: message.receiverId,
        text: message.text || "",
        img: message.img || null,
        file_url: message.file_url || null,
        createdAt: message.createdAt || new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, formatted]);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [senderID]);

  /** ==========================
   * Auto scroll xuống cuối
   ========================== */
  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollTop = messageEndRef.current.scrollHeight;
    }
  }, [chatMessages]);

  useEffect(() => {
    if (conversationId && socketRef.current) {
      socketRef.current.emit("joinConversation", conversationId);
    }
  }, [conversationId]);
  useEffect(() => {
    init({ data });
  }, []);

  /** ==========================
   * Gửi tin nhắn
   ========================== */
  const sendMessage = async (options = {}) => {
    if (!senderID || !receiverID) return;

    const now = new Date().toISOString();

    let newMessage = {
      senderId: senderID,
      receiverId: receiverID,
      text: text || (options.file ? options.file.name : ""),
      img: null,
      file_url: null,
      createdAt: now,
    };

    try {
      // Upload file nếu có
      if (options.file) {
        const res = await uploadFile(options.file);
        const uploadedPath = res.data?.path;
        if (!uploadedPath) throw new Error("Lỗi upload file");

        const isImage = /^image\//.test(options.file.type);
        const fileUrl = `/public/images/upload/${uploadedPath}`;

        newMessage.img = isImage ? fileUrl : null;
        newMessage.file_url = !isImage ? fileUrl : null;
        if (!text) newMessage.text = options.file.name;
      }

      // Gửi qua socket
      socketRef.current.emit("sendMessage", newMessage);
      setChatMessages((prev) => [...prev, newMessage]);

      // Reset input
      setText("");
      setImg({ file: null, url: "" });
      setEmojiOpen(false);

      // Lưu vào DB
      await saveMessage({
        conversationId,
        senderId: newMessage.senderId,
        receiverId: newMessage.receiverId,
        content: newMessage.text,
        file_url: newMessage.img || newMessage.file_url,
        message_type: newMessage.img
          ? "image"
          : newMessage.file_url
          ? "file"
          : "text",
        createdAt: now,
      });
    } catch (err) {
      console.error("Lỗi gửi/lưu tin nhắn:", err);
    }
  };

  const handleSendMessage = () => {
    if (text.trim() !== "" || img.file) {
      sendMessage({ file: img.file });
    }
  };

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
    <AnimatePresence mode="wait">
      {!receiverUserData ? (
        <motion.div
          key="loading"
          initial={{ opacity: 0, x: -100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 100 }}
          transition={{ duration: 0.01 }}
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
          transition={{ duration: 0.01 }}
          className="chat"
        >
          {/* Header */}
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
                    if (!conversationId || !senderID || !receiverID) return;

                    const url = `http://localhost:3001/doctor/video-call?conversationId=${conversationId}&senderID=${senderID}&receiverID=${receiverID}`;
                    window.open(url, "_blank");
                  }}
                />
              </div>
            </div>
          </div>

          {/* Messages */}
          <div
            className="center"
            ref={messageEndRef}
            style={{ overflowY: "auto", flex: 1, overflowX: "hidden" }}
          >
            {chatMessages.map((msg, index) => {
              const sender = String(msg.senderId?._id || msg.senderId);
              const isOwn = sender === String(senderID);
              const fileName = decodeURIComponent(
                msg.text || msg.file_url?.split("/").pop()
              );

              return (
                <div
                  key={index}
                  className={isOwn ? "message own" : "message other"}
                >
                  <div className="texts">
                    {msg.img ? (
                      <img
                        src={
                          msg.img.startsWith("http")
                            ? msg.img
                            : import.meta.env.VITE_BACKEND_URL + msg.img
                        }
                        alt="chat-img"
                        className="chat-image"
                        style={{
                          borderRadius: "8px",
                        }}
                      />
                    ) : msg.file_url ? (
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
                          href={import.meta.env.VITE_BACKEND_URL + msg.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          title="Tải xuống"
                        >
                          <Download size={18} />
                        </a>
                      </div>
                    ) : msg.text ? (
                      <span
                        style={{
                          padding: 8,
                          backgroundColor: isOwn
                            ? "#dcf8c6"
                            : "rgba(255, 255, 255, 1)",
                          borderRadius: "8px",
                        }}
                        className="text-message"
                      >
                        {msg.text}
                      </span>
                    ) : null}
                    <span style={{ marginTop: 8, fontSize: 13 }}>
                      {format(msg.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input */}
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
  );
};

export default Chat;
