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
  const [callStatus, setCallStatus] = useState("idle");
  const ringtone = useRef(null);

  const otherUserId = currentUserID === patientId ? doctorId : patientId;

  const iceServers = {
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  };

  useEffect(() => {
    requestCall();
  }, [currentUserRole]);

  useEffect(() => {
    ringtone.current = new Audio("/sounds/ring-call.m4r");
    ringtone.current.loop = true;
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const currentUser = await getUserById(currentUserID);
        const receiverUser =
          currentUserRole === "PATIENT"
            ? await getUserById(doctorId)
            : await getUserById(patientId);

        setCurrentUserData(currentUser.data);
        setReceiverUserData(receiverUser.data);
      } catch (error) {
        console.error("Error fetching user info:", error);
      }
    };
    fetchUsers();
  }, [currentUserID, currentUserRole, doctorId, patientId]);

  const initPeerConnection = () => {
    if (peerConnection.current) return peerConnection.current;

    const pc = new RTCPeerConnection(iceServers);

    if (localStream.current) {
      localStream.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStream.current);
      });
    }

    pc.ontrack = (event) => {
      if (peerVideo.current) {
        peerVideo.current.srcObject = event.streams[0];
      }
    };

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

  const setupLocalStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStream.current = stream;
      if (myVideo.current) myVideo.current.srcObject = stream;

      if (peerConnection.current) {
        stream
          .getTracks()
          .forEach((track) => peerConnection.current.addTrack(track, stream));
      }
    } catch (err) {
      console.error("Error accessing media devices:", err);
    }
  };

  useEffect(() => {
    socket.current = io("http://localhost:8080");
    socket.current.emit("addUser", currentUserID);

    socket.current.on("incoming-call", async ({ from }) => {
      try {
        const res = await getUserById(from);
        setCallerData(res.data);
      } catch (e) {
        console.error("Error getting caller info:", e);
      }
      setCallStatus("incoming");
      ringtone.current?.play();
    });

    socket.current.on("call-accepted", async () => {
      await setupLocalStream();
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

    socket.current.on("webrtc-offer", async ({ from, offer }) => {
      await setupLocalStream();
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

    socket.current.on("webrtc-answer", async ({ answer }) => {
      if (peerConnection.current) {
        await peerConnection.current.setRemoteDescription(
          new RTCSessionDescription(answer)
        );
      }
    });

    socket.current.on("webrtc-ice-candidate", async ({ candidate }) => {
      if (peerConnection.current && candidate) {
        try {
          await peerConnection.current.addIceCandidate(
            new RTCIceCandidate(candidate)
          );
        } catch (err) {
          console.error("Error adding ICE candidate:", err);
        }
      }
    });

    socket.current.on("call-ended", () => {
      cleanupCall();
    });

    return () => {
      cleanupCall();
      socket.current.disconnect();
    };
  }, [appointmentId, currentUserID, otherUserId]);

  const cleanupCall = () => {
    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }
    localStream.current?.getTracks().forEach((track) => track.stop());
    localStream.current = null;

    if (myVideo.current) myVideo.current.srcObject = null;
    if (peerVideo.current) peerVideo.current.srcObject = null;

    ringtone.current?.pause();
    ringtone.current.currentTime = 0;

    setCallStatus("idle");
    setCallerData(null);
  };

  const requestCall = async () => {
    await setupLocalStream();
    socket.current.emit("call-request", {
      to: otherUserId,
      from: currentUserID,
      appointmentId,
    });
    setCallStatus("ringing");
  };

  const acceptCall = async () => {
    ringtone.current?.pause();
    ringtone.current.currentTime = 0;

    await setupLocalStream();
    initPeerConnection();

    socket.current.emit("call-accepted", {
      to: otherUserId,
      from: currentUserID,
    });

    setCallStatus("inCall");
    setCallerData(null);
  };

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

  const toggleCamera = () => {
    const videoTrack = localStream.current?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setCameraEnabled(videoTrack.enabled);
    }
  };

  const toggleMic = () => {
    const audioTrack = localStream.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setMicEnabled(audioTrack.enabled);
    }
  };

  const leaveCall = () => {
    socket.current.emit("call-ended", { to: otherUserId });
    cleanupCall();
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

  if (callStatus === "incoming" && callerData) {
    return (
      <div className="incoming-fullscreen">
        <div className="caller-info">
          <img
            src={
              `${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${
                callerData?.avatar || `${callerData?.fullName}.jpg`
              }` || "/default-avatar.png"
            }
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

  return (
    <div className="video-call-wrapper">
      <video ref={peerVideo} autoPlay playsInline className="video-main" />

      <video ref={myVideo} autoPlay playsInline muted className="video-mini" />

      {callStatus !== "inCall" && (
        <div className="connecting-status">
          <p>Đang kết nối...</p>
        </div>
      )}

      <LocalControls />
    </div>
  );
};

export default VideoCallPage;
