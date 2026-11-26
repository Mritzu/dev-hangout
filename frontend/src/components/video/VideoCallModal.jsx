import { useEffect, useRef, useState, useCallback } from "react";
import toast from "react-hot-toast";
import {
    Mic,
    MicOff,
    Video,
    VideoOff,
    Monitor,
    PhoneOff,
    X,
    Users,
    Sparkles,
} from "lucide-react";
import socket from "../../socket/socket.js";

const ICE_SERVERS = {
    iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
    ],
};

export default function VideoCallModal({
    open,
    onClose,
    projectId,
    projectName = "Project Room",
    currentUser,
}) {
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);

    const localStreamRef = useRef(null);
    const screenStreamRef = useRef(null);
    const peerConnectionsRef = useRef(new Map()); // socketId -> RTCPeerConnection

    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    const [peers, setPeers] = useState([]);
    const [remoteConnected, setRemoteConnected] = useState(false);
    const [callDuration, setCallDuration] = useState(0);

    // Call timer
    useEffect(() => {
        if (!open) return;
        const timer = setInterval(() => {
            setCallDuration((prev) => prev + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [open]);

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    };

    // ----------------------------------------------------
    // Create Peer Connection Helper
    // ----------------------------------------------------
    const createPeerConnection = useCallback((targetSocketId) => {
        if (peerConnectionsRef.current.has(targetSocketId)) {
            return peerConnectionsRef.current.get(targetSocketId);
        }

        const pc = new RTCPeerConnection(ICE_SERVERS);

        // Add local tracks to peer connection
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach((track) => {
                pc.addTrack(track, localStreamRef.current);
            });
        }

        // On ICE Candidate found
        pc.onicecandidate = (event) => {
            if (event.candidate) {
                socket.emit("call:signal-candidate", {
                    to: targetSocketId,
                    candidate: event.candidate,
                });
            }
        };

        // On Remote Track received
        pc.ontrack = (event) => {
            console.log("📹 Remote track received from", targetSocketId);
            if (remoteVideoRef.current && event.streams[0]) {
                remoteVideoRef.current.srcObject = event.streams[0];
                setRemoteConnected(true);
            }
        };

        pc.onconnectionstatechange = () => {
            console.log(`📡 Peer ${targetSocketId} state:`, pc.connectionState);
            if (pc.connectionState === "disconnected" || pc.connectionState === "failed" || pc.connectionState === "closed") {
                setRemoteConnected(false);
            }
        };

        peerConnectionsRef.current.set(targetSocketId, pc);
        return pc;
    }, []);

    // ----------------------------------------------------
    // Initialize Local Media & WebRTC Handlers
    // ----------------------------------------------------
    useEffect(() => {
        if (!open || !projectId) return;

        let active = true;

        const startCall = async () => {
            try {
                // Request camera and microphone
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true,
                });

                if (!active) {
                    stream.getTracks().forEach((t) => t.stop());
                    return;
                }

                localStreamRef.current = stream;
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }

                // Make sure socket is connected
                if (!socket.connected) {
                    socket.connect();
                }

                // Join the call room
                socket.emit("call:join-room", { projectId }, async (response) => {
                    if (!response?.success) {
                        toast.error(response?.message || "Failed to join video call");
                        return;
                    }

                    console.log("📹 Joined call room, existing peers:", response.peers);
                    setPeers(response.peers || []);

                    // Create offer for each existing peer
                    for (const peer of response.peers || []) {
                        try {
                            const pc = createPeerConnection(peer.socketId);
                            const offer = await pc.createOffer();
                            await pc.setLocalDescription(offer);

                            socket.emit("call:signal-offer", {
                                to: peer.socketId,
                                offer,
                            });
                        } catch (err) {
                            console.error("Error creating offer for peer:", err);
                        }
                    }
                });
            } catch (err) {
                console.error("Failed to access camera/mic:", err);
                toast.error("Could not access camera or microphone. Please check browser permissions.");
            }
        };

        startCall();

        // Socket listeners
        const handleUserJoined = async ({ socketId, user }) => {
            toast.success(`${user?.name || "Teammate"} joined the call!`);
            setPeers((prev) => [...prev.filter((p) => p.socketId !== socketId), { socketId, user }]);
        };

        const handleOffer = async ({ from, offer, caller }) => {
            console.log("📨 Received offer from", caller?.name || from);
            try {
                const pc = createPeerConnection(from);
                await pc.setRemoteDescription(new RTCSessionDescription(offer));
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);

                socket.emit("call:signal-answer", {
                    to: from,
                    answer,
                });
            } catch (err) {
                console.error("Error handling offer:", err);
            }
        };

        const handleAnswer = async ({ from, answer }) => {
            console.log("📨 Received answer from", from);
            const pc = peerConnectionsRef.current.get(from);
            if (pc) {
                try {
                    await pc.setRemoteDescription(new RTCSessionDescription(answer));
                } catch (err) {
                    console.error("Error setting remote answer:", err);
                }
            }
        };

        const handleCandidate = async ({ from, candidate }) => {
            const pc = peerConnectionsRef.current.get(from);
            if (pc) {
                try {
                    await pc.addIceCandidate(new RTCIceCandidate(candidate));
                } catch (err) {
                    console.error("Error adding ICE candidate:", err);
                }
            }
        };

        const handleUserLeft = ({ socketId, user }) => {
            toast(`${user?.name || "Teammate"} left the call.`);
            setPeers((prev) => prev.filter((p) => p.socketId !== socketId));
            const pc = peerConnectionsRef.current.get(socketId);
            if (pc) {
                pc.close();
                peerConnectionsRef.current.delete(socketId);
            }
            if (peerConnectionsRef.current.size === 0) {
                setRemoteConnected(false);
            }
        };

        socket.on("call:user-joined", handleUserJoined);
        socket.on("call:signal-offer", handleOffer);
        socket.on("call:signal-answer", handleAnswer);
        socket.on("call:signal-candidate", handleCandidate);
        socket.on("call:user-left", handleUserLeft);

        const pcs = peerConnectionsRef.current;

        return () => {
            active = false;
            // Clean up socket listeners
            socket.off("call:user-joined", handleUserJoined);
            socket.off("call:signal-offer", handleOffer);
            socket.off("call:signal-answer", handleAnswer);
            socket.off("call:signal-candidate", handleCandidate);
            socket.off("call:user-left", handleUserLeft);

            // Notify server leaving room
            socket.emit("call:leave-room", { projectId });

            // Stop local media
            if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach((track) => track.stop());
                localStreamRef.current = null;
            }

            // Stop screen share
            if (screenStreamRef.current) {
                screenStreamRef.current.getTracks().forEach((track) => track.stop());
                screenStreamRef.current = null;
            }

            // Close peer connections
            pcs.forEach((pc) => pc.close());
            pcs.clear();

            setRemoteConnected(false);
            setPeers([]);
            setCallDuration(0);
        };
    }, [open, projectId, createPeerConnection]);

    // ----------------------------------------------------
    // Controls: Mute Audio
    // ----------------------------------------------------
    const toggleMute = () => {
        if (!localStreamRef.current) return;
        const audioTracks = localStreamRef.current.getAudioTracks();
        if (audioTracks.length > 0) {
            const nextState = !audioTracks[0].enabled;
            audioTracks[0].enabled = nextState;
            setIsMuted(!nextState);
            toast(nextState ? "Microphone on" : "Microphone muted");
        }
    };

    // ----------------------------------------------------
    // Controls: Video On/Off
    // ----------------------------------------------------
    const toggleVideo = () => {
        if (!localStreamRef.current) return;
        const videoTracks = localStreamRef.current.getVideoTracks();
        if (videoTracks.length > 0) {
            const nextState = !videoTracks[0].enabled;
            videoTracks[0].enabled = nextState;
            setIsVideoOff(!nextState);
            toast(nextState ? "Camera on" : "Camera off");
        }
    };

    // ----------------------------------------------------
    // Controls: Screen Share
    // ----------------------------------------------------
    const toggleScreenShare = async () => {
        if (isScreenSharing) {
            // Revert back to camera track
            if (screenStreamRef.current) {
                screenStreamRef.current.getTracks().forEach((t) => t.stop());
                screenStreamRef.current = null;
            }

            const cameraTrack = localStreamRef.current?.getVideoTracks()[0];
            if (cameraTrack) {
                peerConnectionsRef.current.forEach((pc) => {
                    const senders = pc.getSenders();
                    const videoSender = senders.find((s) => s.track && s.track.kind === "video");
                    if (videoSender) {
                        videoSender.replaceTrack(cameraTrack);
                    }
                });

                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = localStreamRef.current;
                }
            }

            setIsScreenSharing(false);
            toast("Screen sharing stopped");
        } else {
            try {
                const screenStream = await navigator.mediaDevices.getDisplayMedia({
                    video: true,
                });

                screenStreamRef.current = screenStream;
                const screenTrack = screenStream.getVideoTracks()[0];

                // Replace sender video track for all active peer connections
                peerConnectionsRef.current.forEach((pc) => {
                    const senders = pc.getSenders();
                    const videoSender = senders.find((s) => s.track && s.track.kind === "video");
                    if (videoSender) {
                        videoSender.replaceTrack(screenTrack);
                    }
                });

                // Show screen in local preview
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = screenStream;
                }

                screenTrack.onended = () => {
                    toggleScreenShare();
                };

                setIsScreenSharing(true);
                toast.success("Presenting your screen");
            } catch (err) {
                console.error("Screen share error:", err);
            }
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-sm">
            <div className="relative flex h-[92vh] w-full max-w-5xl flex-col rounded-none border-4 border-[#131313] bg-[#131313] shadow-[10px_10px_0px_#0A3BFF] overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between border-b-2 border-white/10 bg-[#131313] px-5 py-3 text-white">
                    <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center border-2 border-white bg-[#0A3BFF] text-white font-['Barlow_Condensed'] font-black text-sm">
                            DH
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="font-['Barlow_Condensed'] uppercase font-black text-xl tracking-tight text-white">
                                    {projectName}
                                </h2>
                                <span className="inline-flex items-center gap-1.5 rounded-none border border-emerald-400/40 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-emerald-300">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    WEBRTC P2P LIVE
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <span className="font-['Barlow_Condensed'] uppercase tracking-widest text-xs font-bold text-white/60">
                            {formatDuration(callDuration)}
                        </span>

                        <button
                            type="button"
                            onClick={onClose}
                            className="flex h-7 w-7 items-center justify-center border border-white/20 bg-white/10 text-white hover:bg-[#FF70C6] hover:text-[#131313] transition-colors"
                        >
                            <X size={15} strokeWidth={2.5} />
                        </button>
                    </div>
                </div>

                {/* Main Video Canvas Area */}
                <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
                    {/* Remote Video (Main Stage) */}
                    <video
                        ref={remoteVideoRef}
                        autoPlay
                        playsInline
                        className={`h-full w-full object-cover ${remoteConnected ? "block" : "hidden"}`}
                    />

                    {/* Waiting State if no remote peer connected */}
                    {!remoteConnected && (
                        <div className="flex flex-col items-center justify-center p-6 text-center text-white">
                            <div className="flex h-16 w-16 items-center justify-center border-2 border-white bg-[#0A3BFF] text-white shadow-[4px_4px_0px_#FF70C6] mb-4">
                                <Users size={28} strokeWidth={2.5} />
                            </div>

                            <h3 className="font-['Barlow_Condensed'] uppercase font-black text-3xl tracking-tight">
                                WAITING FOR TEAMMATES...
                            </h3>

                            <p className="mt-2 max-w-sm font-['Instrument_Serif'] italic text-base text-white/70">
                                You are in the project room. Teammates who click "Join Video Call" will connect automatically via WebRTC peer-to-peer.
                            </p>

                            <div className="mt-4 flex items-center gap-2 border border-white/20 bg-white/5 px-3 py-1.5 font-['Barlow_Condensed'] text-xs font-bold uppercase tracking-wider text-white/60">
                                <Sparkles size={13} className="text-[#FDE38A]" />
                                Google STUN Server Active · High-Speed Media Stream
                            </div>
                        </div>
                    )}

                    {/* Local Video (Floating Picture-in-Picture) */}
                    <div className="absolute bottom-5 right-5 h-36 w-48 sm:h-44 sm:w-60 border-2 border-white bg-[#131313] shadow-[4px_4px_0px_#131313] overflow-hidden">
                        <video
                            ref={localVideoRef}
                            autoPlay
                            muted
                            playsInline
                            className={`h-full w-full object-cover ${isVideoOff ? "hidden" : "block"} ${isScreenSharing ? "" : "-scale-x-100"}`}
                        />

                        {isVideoOff && (
                            <div className="flex h-full w-full flex-col items-center justify-center bg-[#131313] text-white">
                                <div className="flex h-10 w-10 items-center justify-center border-2 border-white bg-[#FF70C6] text-[#131313] font-['Barlow_Condensed'] font-black text-lg">
                                    {(currentUser?.name || "U").charAt(0).toUpperCase()}
                                </div>
                                <span className="mt-2 font-['Barlow_Condensed'] uppercase text-[10px] font-bold tracking-wider text-white/60">
                                    CAMERA OFF
                                </span>
                            </div>
                        )}

                        <div className="absolute top-2 left-2 flex items-center gap-1 border border-white/30 bg-black/60 px-1.5 py-0.5 text-[9px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-white">
                            YOU {isMuted && "· MUTED"} {isScreenSharing && "· SCREEN"}
                        </div>
                    </div>
                </div>

                {/* Floating Bottom Controls Dock */}
                <div className="flex items-center justify-between border-t-2 border-white/10 bg-[#131313] px-6 py-4">
                    {/* Left: Connected participants info */}
                    <div className="hidden sm:flex items-center gap-2 text-white/80">
                        <Users size={16} />
                        <span className="font-['Barlow_Condensed'] uppercase font-bold text-xs tracking-wider">
                            {peers.length + 1} {peers.length === 0 ? "PARTICIPANT" : "PARTICIPANTS"}
                        </span>
                    </div>

                    {/* Center: Action Buttons */}
                    <div className="flex items-center gap-3 mx-auto sm:mx-0">
                        {/* Mic Button */}
                        <button
                            type="button"
                            onClick={toggleMute}
                            title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
                            className={`flex h-11 w-11 items-center justify-center border-2 border-white transition-all shadow-[2px_2px_0px_white] hover:translate-x-[-1px] hover:translate-y-[-1px] ${
                                isMuted
                                    ? "bg-[#FF5900] text-white"
                                    : "bg-white text-[#131313] hover:bg-[#FDE38A]"
                            }`}
                        >
                            {isMuted ? <MicOff size={18} strokeWidth={2.5} /> : <Mic size={18} strokeWidth={2.5} />}
                        </button>

                        {/* Camera Button */}
                        <button
                            type="button"
                            onClick={toggleVideo}
                            title={isVideoOff ? "Turn Camera On" : "Turn Camera Off"}
                            className={`flex h-11 w-11 items-center justify-center border-2 border-white transition-all shadow-[2px_2px_0px_white] hover:translate-x-[-1px] hover:translate-y-[-1px] ${
                                isVideoOff
                                    ? "bg-[#FF5900] text-white"
                                    : "bg-white text-[#131313] hover:bg-[#FDE38A]"
                            }`}
                        >
                            {isVideoOff ? <VideoOff size={18} strokeWidth={2.5} /> : <Video size={18} strokeWidth={2.5} />}
                        </button>

                        {/* Screen Share Button */}
                        <button
                            type="button"
                            onClick={toggleScreenShare}
                            title={isScreenSharing ? "Stop Sharing Screen" : "Share Screen"}
                            className={`flex h-11 w-11 items-center justify-center border-2 border-white transition-all shadow-[2px_2px_0px_white] hover:translate-x-[-1px] hover:translate-y-[-1px] ${
                                isScreenSharing
                                    ? "bg-[#0A3BFF] text-white"
                                    : "bg-white text-[#131313] hover:bg-[#FF70C6]"
                            }`}
                        >
                            <Monitor size={18} strokeWidth={2.5} />
                        </button>

                        {/* End Call Button */}
                        <button
                            type="button"
                            onClick={onClose}
                            title="End Call"
                            className="flex h-11 items-center gap-2 border-2 border-white bg-[#FF5900] px-4 font-['Barlow_Condensed'] font-black uppercase text-xs tracking-wider text-white shadow-[2px_2px_0px_white] hover:bg-red-700 transition-all hover:translate-x-[-1px] hover:translate-y-[-1px]"
                        >
                            <PhoneOff size={16} strokeWidth={2.5} />
                            <span>LEAVE CALL</span>
                        </button>
                    </div>

                    {/* Right spacer for centering */}
                    <div className="hidden sm:block w-28 text-right font-['Barlow_Condensed'] uppercase text-xs font-bold text-white/50">
                        DEV HANGOUT CALL
                    </div>
                </div>
            </div>
        </div>
    );
}
