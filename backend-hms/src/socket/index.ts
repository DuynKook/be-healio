import { Server } from "socket.io";

export default function initSocket(io: Server) {
  let onlineUsers = new Map<string, string>();

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("addUser", (userId: string) => {
      onlineUsers.set(userId, socket.id);
      io.to(socket.id).emit("onlineUsersList", Array.from(onlineUsers.keys()));
    });

    socket.on("sendMessage", ({ senderId, receiverId, text, img }) => {
      const receiverSocketId = onlineUsers.get(receiverId);
      const message = { senderId, text, img, createdAt: new Date() };
      if (receiverSocketId)
        io.to(receiverSocketId).emit("receiveMessage", message);
    });

    // WebRTC signaling
    socket.on("webrtc-offer", ({ to, from, offer }) => {
      const receiverSocketId = onlineUsers.get(to);
      if (receiverSocketId)
        io.to(receiverSocketId).emit("webrtc-offer", { from, offer });
    });

    socket.on("webrtc-answer", ({ to, from, answer }) => {
      const receiverSocketId = onlineUsers.get(to);
      if (receiverSocketId)
        io.to(receiverSocketId).emit("webrtc-answer", { from, answer });
    });

    socket.on("webrtc-ice-candidate", ({ to, from, candidate }) => {
      const receiverSocketId = onlineUsers.get(to);
      if (receiverSocketId)
        io.to(receiverSocketId).emit("webrtc-ice-candidate", {
          from,
          candidate,
        });
    });

    socket.on("disconnect", () => {
      for (let [userId, sockId] of onlineUsers) {
        if (sockId === socket.id) {
          onlineUsers.delete(userId);
          break;
        }
      }
    });
  });
}
