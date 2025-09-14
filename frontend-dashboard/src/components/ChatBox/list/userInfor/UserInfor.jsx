import "./UserInfor.css";
import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

const Userinfor = () => {
  const [searchParams] = useSearchParams();
  const currentUserID = searchParams.get("currentUserID");
  const currentUserRole = searchParams.get("currentRole");
  const user = useSelector((state) => state.account?.user);

  const [userData, setUserData] = useState(null);

  useEffect(() => {
    if (user) {
      setUserData(user);
    }
  }, [user]);

  // Tạo đường dẫn hình ảnh dựa trên vai trò
  const getAvatarUrl = () => {
    if (userData?.avatar) {
      return `${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${
        userData.avatar
      }`;
    }
    return "/assets/images/chat-icon/avatar.png"; // fallback nếu không có hình ảnh
  };

  return (
    <div className="userInfo">
      <div className="user">
        <img src={getAvatarUrl()} alt="avatar" className="avatar" />
        <p style={{ color: "black", fontWeight: 500 }}>
          {userData?.fullName || "Người dùng"}
        </p>
      </div>
      <div className="icons">
        <img src="/assets/images/chat-icon/more.png" alt="more" />
        {/* <img src="/assets/images/chat-icon/video.png" alt="video" /> */}
        <img src="/assets/images/chat-icon/edit.png" alt="edit" />
      </div>
    </div>
  );
};

export default Userinfor;
