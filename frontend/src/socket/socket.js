import { io } from "socket.io-client";

const apiBaseUrl =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const socketUrl =
    import.meta.env.VITE_SOCKET_URL ||
    new URL(apiBaseUrl, window.location.origin).origin;

const socket = io(
    socketUrl,
    {
        autoConnect: false,
        withCredentials: true
    }
);


// ==========================================
// CONNECT
// ==========================================

socket.on(
    "connect",
    () => {

        console.log(
            "🟢 SOCKET CONNECTED:",
            socket.id
        );

    }
);


// ==========================================
// CONNECTION ERROR
// ==========================================

socket.on(
    "connect_error",
    (error) => {

        console.error(
            "🔴 SOCKET CONNECTION ERROR:",
            error.message
        );

    }
);


// ==========================================
// DISCONNECT
// ==========================================

socket.on(
    "disconnect",
    (reason) => {

        console.log(
            "🟡 SOCKET DISCONNECTED:",
            reason
        );

    }
);


export default socket;