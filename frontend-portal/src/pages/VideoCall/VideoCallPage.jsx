import React, { useEffect, useRef, useState } from "react";
import {
  FaPhone,
  FaPhoneSlash,
  FaMicrophone,
  FaMicrophoneSlash,
  FaVideo,
  FaVideoSlash,
} from "react-icons/fa";
import { getUserById } from "services/auth.user/user.auth.services";
import { useSearchParams } from "react-router-dom";
import io from "socket.io-client";
import "./VideoCall.css";

const VideoCallPage = () => {
  const [searchParams] = useSearchParams();
  const appointmentId = searchParams.get("appointmentId");
  const patientId = searchParams.get("patientId");
  const doctorId = searchParams.get("doctorId");
  const currentUserID = searchParams.get("currentUserID");
  const currentUserRole = searchParams.get("currentRole");

  const [currentUserData, setCurrentUserData] = useState(null);
  const [receiverUserData, setReceiverUserData] = useState(null);
  const [callerData, setCallerData] = useState(null);

  const myVideo = useRef(null);
  const peerVideo = useRef(null);
  const localStream = useRef(null);
  const peerConnection = useRef(null);
  const socket = useRef(null);

  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);
  const [callStatus, setCallStatus] = useState("idle"); // idle | ringing | incoming | inCall | rejected
  const ringtone = useRef(null);

  const otherUserId = currentUserID === patientId ? doctorId : patientId;

  const iceServers = {
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  };

  // Khởi tạo ringtone
  useEffect(() => {
    ringtone.current = new Audio("/sounds/ring-call.m4r");
    ringtone.current.loop = true;
  }, []);

  // Tạo peer connection
  const initPeerConnection = () => {
    if (peerConnection.current) return peerConnection.current; // reuse

    const pc = new RTCPeerConnection(iceServers);

    // Add local tracks
    if (localStream.current) {
      localStream.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStream.current);
      });
    }

    // Khi nhận remote track
    pc.ontrack = (event) => {
      if (peerVideo.current) {
        peerVideo.current.srcObject = event.streams[0];
      }
    };

    // Khi có ICE candidate mới
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.current.emit("webrtc-ice-candidate", {
          candidate: event.candidate,
          to: otherUserId,
          from: currentUserID,
        });
      }
    };

    peerConnection.current = pc;
    return pc;
  };

  // Fetch user info
  useEffect(() => {
    const fetchData = async () => {
      try {
        const currentUser = await getUserById(currentUserID);
        const receiverUser =
          currentUserRole === "PATIENT"
            ? await getUserById(doctorId)
            : await getUserById(patientId);

        setCurrentUserData(currentUser.data);
        setReceiverUserData(receiverUser.data);
      } catch (error) {
        console.error("Lỗi khi fetch người dùng:", error);
      }
    };
    fetchData();
  }, [currentUserID, currentUserRole, doctorId, patientId]);

  // Setup socket + signaling
  useEffect(() => {
    socket.current = io("http://localhost:8080");
    socket.current.emit("addUser", currentUserID);

    // Nhận offer
    socket.current.on("webrtc-offer", async ({ from, offer }) => {
      const pc = initPeerConnection();

      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socket.current.emit("webrtc-answer", {
        to: from,
        from: currentUserID,
        answer,
      });

      setCallStatus("inCall");
    });

    // Nhận answer
    socket.current.on("webrtc-answer", async ({ answer }) => {
      if (peerConnection.current) {
        await peerConnection.current.setRemoteDescription(
          new RTCSessionDescription(answer)
        );
      }
    });

    // Nhận ICE candidate
    socket.current.on("webrtc-ice-candidate", async ({ candidate }) => {
      if (peerConnection.current && candidate) {
        try {
          await peerConnection.current.addIceCandidate(
            new RTCIceCandidate(candidate)
          );
        } catch (err) {
          console.error("Lỗi add ICE candidate:", err);
        }
      }
    });

    // Cuộc gọi đến
    socket.current.on("incoming-call", async ({ from }) => {
      try {
        const res = await getUserById(from);
        setCallerData(res.data);
      } catch (e) {
        console.error("Không lấy được thông tin caller:", e);
      }
      setCallStatus("incoming");
      ringtone.current?.play();
    });

    // Caller kết thúc trước khi nhận
    socket.current.on("call-ended", () => {
      setCallStatus("idle");
      setCallerData(null);
      ringtone.current?.pause();
      ringtone.current.currentTime = 0;
    });

    // Bên kia chấp nhận
    socket.current.on("call-accepted", async () => {
      // Caller tạo offer
      const pc = initPeerConnection();
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      socket.current.emit("webrtc-offer", {
        offer,
        to: otherUserId,
        from: currentUserID,
      });

      setCallStatus("inCall");
    });

    // Bên kia từ chối
    socket.current.on("call-rejected", () => {
      setCallStatus("rejected");
      setCallerData(null);
      setTimeout(() => setCallStatus("idle"), 2000);
    });

    return () => {
      socket.current.disconnect();
      if (peerConnection.current) peerConnection.current.close();
      peerConnection.current = null;
    };
  }, [appointmentId, currentUserID, otherUserId]);

  // Lấy local stream camera/mic
  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((stream) => {
        localStream.current = stream;
        if (myVideo.current) myVideo.current.srcObject = stream;

        // Add track vào peerConnection nếu đã init
        if (peerConnection.current) {
          stream
            .getTracks()
            .forEach((track) => peerConnection.current.addTrack(track, stream));
        }
      })
      .catch((err) => console.error("Lỗi getUserMedia:", err));
  }, []);

  // Gửi yêu cầu gọi
  const requestCall = () => {
    socket.current.emit("call-request", {
      to: otherUserId,
      from: currentUserID,
      appointmentId,
    });
    setCallStatus("ringing");
  };

  // Chấp nhận cuộc gọi
  const acceptCall = () => {
    ringtone.current?.pause();
    ringtone.current.currentTime = 0;

    initPeerConnection(); // tạo peerConnection và add local tracks

    socket.current.emit("call-accepted", {
      to: otherUserId,
      from: currentUserID,
    });

    if (myVideo.current && localStream.current) {
      myVideo.current.srcObject = localStream.current;
    }

    setCallStatus("inCall");
    setCallerData(null);
  };

  // Từ chối cuộc gọi
  const rejectCall = () => {
    ringtone.current?.pause();
    ringtone.current.currentTime = 0;
    socket.current.emit("call-rejected", {
      to: otherUserId,
      from: currentUserID,
    });
    setCallStatus("idle");
    setCallerData(null);
  };

  // Tắt/bật camera
  const toggleCamera = () => {
    const videoTrack = localStream.current?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setCameraEnabled(videoTrack.enabled);
    }
  };

  // Tắt/bật mic
  const toggleMic = () => {
    const audioTrack = localStream.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setMicEnabled(audioTrack.enabled);
    }
  };

  // Rời cuộc gọi
  const leaveCall = () => {
    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }
    localStream.current?.getTracks().forEach((track) => track.stop());
    localStream.current = null;

    if (myVideo.current) myVideo.current.srcObject = null;
    if (peerVideo.current) peerVideo.current.srcObject = null;

    socket.current.emit("call-ended", { to: otherUserId });

    setCallStatus("idle");
  };

  const LocalControls = () => (
    <div className="video-controls">
      {callStatus === "idle" && (
        <button onClick={requestCall} title="Bắt đầu gọi" className="btn blue">
          <FaPhone size={20} />
        </button>
      )}
      {callStatus === "ringing" && (
        <div className="status-banner">Đang gọi...</div>
      )}
      {callStatus === "inCall" && (
        <button onClick={leaveCall} title="Rời cuộc gọi" className="btn red">
          <FaPhoneSlash size={20} />
        </button>
      )}
      <button
        onClick={toggleCamera}
        title={cameraEnabled ? "Tắt camera" : "Bật camera"}
        className="btn blue"
      >
        {cameraEnabled ? <FaVideo size={20} /> : <FaVideoSlash size={20} />}
      </button>
      <button
        onClick={toggleMic}
        title={micEnabled ? "Tắt mic" : "Bật mic"}
        className="btn blue"
      >
        {micEnabled ? (
          <FaMicrophone size={20} />
        ) : (
          <FaMicrophoneSlash size={20} />
        )}
      </button>
    </div>
  );

  // Màn hình incoming kiểu Zalo
  if (callStatus === "incoming" && callerData) {
    return (
      <div className="incoming-fullscreen">
        <div className="caller-info">
          <img
            src={callerData.avatar || "/default-avatar.png"}
            alt="Caller Avatar"
            className="caller-avatar"
          />
          <h2>{callerData.fullName || "Người gọi"}</h2>
          <p>Đang gọi cho bạn...</p>
        </div>
        <div className="incoming-buttons">
          <button className="btn green" onClick={acceptCall}>
            <FaPhone size={28} />
          </button>
          <button className="btn red" onClick={rejectCall}>
            <FaPhoneSlash size={28} />
          </button>
        </div>
      </div>
    );
  }

  // Màn hình video call 2 khung
  return (
    <div className="video-container">
      <div className="video-box">
        <video ref={myVideo} autoPlay playsInline muted className="video" />
        <div className="label">
          Bạn ({currentUserRole === "PATIENT" ? "Bệnh nhân" : "Bác sĩ"})
        </div>
        <LocalControls />
      </div>

      <div className="video-box">
        <video ref={peerVideo} autoPlay playsInline className="video" />
        <div className="label">
          {currentUserRole === "PATIENT"
            ? `Bác sĩ (${receiverUserData?.fullName || "Đang tải..."})`
            : `Bệnh nhân (${receiverUserData?.fullName || "Đang tải..."})`}
        </div>
      </div>
    </div>
  );
};

export default VideoCallPage;
