import { Server } from "socket.io";

export default function initSocket(io: Server) {
  // Map userId -> socketId
  let onlineUsers = new Map<string, string>();

  io.on("connection", (socket) => {
    console.log(`[Socket] User connected: ${socket.id}`);

    // ===== User Management =====
    socket.on("addUser", (userId: string) => {
      if (!userId) return;
      onlineUsers.set(userId, socket.id);
      console.log(`[Socket] User added: ${userId}`);
      io.emit("onlineUsersList", Array.from(onlineUsers.keys()));
    });

    socket.on("disconnect", () => {
      for (let [userId, sockId] of onlineUsers) {
        if (sockId === socket.id) {
          onlineUsers.delete(userId);
          console.log(`[Socket] User disconnected: ${userId}`);
          break;
        }
      }
      io.emit("onlineUsersList", Array.from(onlineUsers.keys()));
    });

    // ===== Chat (giữ nguyên) =====
    socket.on("sendMessage", ({ senderId, receiverId, text, img }) => {
      const receiverSocketId = onlineUsers.get(receiverId);
      const message = { senderId, text, img, createdAt: new Date() };
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("receiveMessage", message);
      }
    });

    // ===== Video Call Signaling =====

    // 1. Gửi yêu cầu gọi
    socket.on("call-request", ({ to, from, appointmentId }) => {
      if (!to || !from) return;
      const receiverSocketId = onlineUsers.get(to);

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("incoming-call", { from, appointmentId });
      } else {
        io.to(socket.id).emit("user-offline", { to });
      }
    });

    // 2. Người nhận chấp nhận
    socket.on("call-accepted", ({ to, from }) => {
      if (!to || !from) return;
      const callerSocketId = onlineUsers.get(to);

      if (callerSocketId) {
        io.to(callerSocketId).emit("call-accepted", { from });
      }
    });

    // 3. Người nhận từ chối
    socket.on("call-rejected", ({ to, from }) => {
      if (!to || !from) return;
      const callerSocketId = onlineUsers.get(to);

      if (callerSocketId) {
        io.to(callerSocketId).emit("call-rejected", { from });
      }
    });

    // 4. Người rời cuộc gọi
    socket.on("call-ended", ({ to, from }) => {
      if (!to || !from) return;
      const receiverSocketId = onlineUsers.get(to);

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("call-ended", { from });
      }
    });

    // ===== WebRTC Signaling =====

    // Offer
    socket.on("webrtc-offer", ({ to, from, offer }) => {
      if (!to || !from || !offer) return;
      const receiverSocketId = onlineUsers.get(to);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("webrtc-offer", { from, offer });
      }
    });

    // Answer
    socket.on("webrtc-answer", ({ to, from, answer }) => {
      if (!to || !from || !answer) return;
      const receiverSocketId = onlineUsers.get(to);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("webrtc-answer", { from, answer });
      }
    });

    // ICE Candidate
    socket.on("webrtc-ice-candidate", ({ to, from, candidate }) => {
      if (!to || !from || !candidate) return;
      const receiverSocketId = onlineUsers.get(to);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("webrtc-ice-candidate", {
          from,
          candidate,
        });
      }
    });
  });
}
