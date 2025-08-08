import "./ChatList.css";
import { getChatList } from "services/chatbox/api.chat";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const ChatList = () => {
  const [chatList, setChatList] = useState([]);
  const navigate = useNavigate();
  const user = useSelector((state) => state.account?.user);
  console.log("Current user in ChatList:", user);

  useEffect(() => {
    const fetchChatList = async () => {
      try {
        const payload = {
          _id: user._id,
          role: user.role || user.roleId?.roleName, // fallback cho cả 2 trường hợp
        };
        const res = await getChatList(payload);
        console.log("Chat list response:", res.data);

        // API trả { success: true, data: [...] }
        if (Array.isArray(res.data)) {
          setChatList(res.data);
        } else {
          setChatList([]); // fallback
        }
      } catch (error) {
        console.error("Lỗi khi lấy chat list:", error);
        setChatList([]);
      }
    };

    if (user?._id) fetchChatList();
  }, [user?._id]);

  const handleSelectChat = (chat) => {
    navigate(
      `/user/dashboard/messages?appointmentId=${chat.appointmentId}&doctorId=${chat.doctorId}&patientId=${chat.patientId}&currentUserID=${user._id}&currentRole=${user.roleId.roleName}`
    );
  };

  const getAvatarUrl = (targetUser) => {
    if (targetUser?.avatar) {
      return `${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${
        targetUser.avatar
      }`;
    }
    return "/assets/images/chat-icon/avatar.png";
  };

  return (
    <div className="chatList">
      <div className="search">
        <div className="searchBar">
          <img src="/assets/images/chat-icon/search.png" alt="" />
          <input type="text" placeholder="Search" />
        </div>
      </div>

      {chatList.length > 0 ? (
        chatList.map((chat) => (
          <div
            className="item"
            key={chat.appointmentId}
            onClick={() => handleSelectChat(chat)}
            style={{ cursor: "pointer" }}
          >
            <img src={getAvatarUrl(chat.targetUser)} alt="avatar" />
            <div className="texts">
              <span>{chat.targetUser?.fullName}</span>
              <p>{chat.lastMessage?.text || "Chưa có tin nhắn"}</p>
            </div>
          </div>
        ))
      ) : (
        <p style={{ textAlign: "center" }}>Không có cuộc trò chuyện nào</p>
      )}
    </div>
  );
};

export default ChatList;
