import "./ChatList.css";
import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getChatList, createConversation } from "services/chatMessage.api";
import { fetchListUser } from "services/user.api";

const ChatList = () => {
  const [chatList, setChatList] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const user = useSelector((state) => state.account?.user);

  // ===== Lấy danh sách hội thoại =====
  const fetchChatList = useCallback(async () => {
    if (!user?._id) return;
    try {
      const res = await getChatList(user._id);
      if (Array.isArray(res.data)) {
        setChatList(res.data);
      } else {
        setChatList([]);
      }
    } catch (error) {
      console.error("Lỗi khi lấy chat list:", error);
      setChatList([]);
    }
  }, [user?._id]);

  useEffect(() => {
    fetchChatList();
  }, [fetchChatList]);

  // ===== Tìm kiếm user =====
  const handleSearch = async (value) => {
    setSearchTerm(value);

    if (!value.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      // lấy tất cả user từ backend
      const res = await fetchListUser();
      if (Array.isArray(res.data)) {
        const keyword = value.toLowerCase();

        // lọc theo fullName hoặc email
        const filtered = res.data.filter(
          (u) =>
            u._id !== user._id && // loại bỏ user hiện tại
            (u.fullName?.toLowerCase().includes(keyword) ||
              u.email?.toLowerCase().includes(keyword))
        );

        setSearchResults(filtered);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error("Lỗi khi tìm user:", error);
      setSearchResults([]);
    }
  };

  // chọn user
  const handleSelectUser = async (targetUser) => {
    try {
      let existingChat = chatList.find(
        (chat) => chat.targetUser?._id === targetUser._id
      );

      let conversationId;
      if (existingChat) {
        conversationId = existingChat.conversationId;
      } else {
        const res = await createConversation(
          user._id,

          targetUser._id
        );
        conversationId = res.data?._id; // chú ý response có { success, data }
        await fetchChatList();
      }

      if (!conversationId) {
        console.error("Không lấy được conversationId");
        return;
      }

      setSearchResults([]);
      setSearchTerm("");

      const basePath = window.location.pathname.split("/")[1];
      navigate(
        `/${basePath}/messages?conversationId=${conversationId}&senderID=${user._id}&receiverID=${targetUser._id}`
      );
    } catch (error) {
      console.error("Lỗi khi chọn user:", error);
    }
  };

  const getAvatarUrl = (avatar) => {
    if (avatar) {
      return `${
        import.meta.env.VITE_BACKEND_URL
      }/public/images/upload/${avatar}`;
    }
    return "/assets/images/chat-icon/avatar.png";
  };

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchResults([]);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  return (
    <div className="chatList">
      {/* Ô tìm kiếm */}
      <div className="search" ref={searchRef}>
        <div className="searchBar">
          <img src="/assets/images/chat-icon/search.png" alt="" />
          <input
            type="text"
            placeholder="Tìm kiếm người dùng..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>

        {searchResults.length > 0 && (
          <div className="searchDropdown">
            {searchResults.map((u) => (
              <div
                key={u._id}
                className="dropdownItem"
                onClick={() => handleSelectUser(u)}
              >
                <img src={getAvatarUrl(u.avatar)} alt="avatar" />
                <div className="texts">
                  <span>{u.fullName}</span>
                  <p>{u.email}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Danh sách hội thoại */}
      {chatList.length > 0 ? (
        chatList.map((chat) => (
          <div
            className="item"
            key={chat.conversationId}
            onClick={() => handleSelectUser(chat.targetUser)}
            style={{ cursor: "pointer" }}
          >
            <img src={getAvatarUrl(chat.targetUser?.avatar)} alt="avatar" />
            <div className="texts">
              <span>{chat.targetUser?.fullName}</span>
              <p>
                {chat.lastMessage?.text
                  ? chat.lastMessage.text
                  : chat.lastMessage?.fileUrl
                  ? "📎 Tệp đính kèm"
                  : "Chưa có tin nhắn"}
              </p>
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
