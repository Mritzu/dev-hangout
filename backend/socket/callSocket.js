// ==========================================
// WEBRTC SIGNALING HANDLER FOR DEV HANGOUT
// ==========================================

const callRooms = new Map(); // projectId -> Map(socketId, user)

export const registerCallSocketHandlers = (io, socket) => {
    // ------------------------------------------
    // JOIN CALL ROOM
    // ------------------------------------------
    socket.on("call:join-room", ({ projectId }, callback) => {
        const numericProjectId = Number(projectId);
        if (!numericProjectId) {
            if (typeof callback === "function") {
                callback({ success: false, message: "Invalid project ID" });
            }
            return;
        }

        const roomName = `call-project-${numericProjectId}`;
        socket.join(roomName);

        if (!callRooms.has(numericProjectId)) {
            callRooms.set(numericProjectId, new Map());
        }

        const roomPeers = callRooms.get(numericProjectId);
        const existingPeers = [];
        roomPeers.forEach((user, socketId) => {
            if (socketId !== socket.id) {
                existingPeers.push({ socketId, user });
            }
        });

        // Register this participant
        roomPeers.set(socket.id, socket.user);

        // Notify other participants in the room
        socket.to(roomName).emit("call:user-joined", {
            socketId: socket.id,
            user: socket.user,
        });

        console.log(`📹 User ${socket.user.id} (${socket.id}) joined call ${roomName}`);

        if (typeof callback === "function") {
            callback({
                success: true,
                peers: existingPeers,
            });
        }
    });

    // ------------------------------------------
    // SDP OFFER
    // ------------------------------------------
    socket.on("call:signal-offer", ({ to, offer }) => {
        if (!to || !offer) return;
        io.to(to).emit("call:signal-offer", {
            from: socket.id,
            offer,
            caller: socket.user,
        });
    });

    // ------------------------------------------
    // SDP ANSWER
    // ------------------------------------------
    socket.on("call:signal-answer", ({ to, answer }) => {
        if (!to || !answer) return;
        io.to(to).emit("call:signal-answer", {
            from: socket.id,
            answer,
        });
    });

    // ------------------------------------------
    // ICE CANDIDATE
    // ------------------------------------------
    socket.on("call:signal-candidate", ({ to, candidate }) => {
        if (!to || !candidate) return;
        io.to(to).emit("call:signal-candidate", {
            from: socket.id,
            candidate,
        });
    });

    // ------------------------------------------
    // LEAVE CALL ROOM
    // ------------------------------------------
    const handleLeave = (projectId) => {
        const numericProjectId = Number(projectId);
        if (!numericProjectId) return;

        const roomName = `call-project-${numericProjectId}`;
        socket.leave(roomName);

        if (callRooms.has(numericProjectId)) {
            const roomPeers = callRooms.get(numericProjectId);
            roomPeers.delete(socket.id);
            if (roomPeers.size === 0) {
                callRooms.delete(numericProjectId);
            }
        }

        socket.to(roomName).emit("call:user-left", {
            socketId: socket.id,
            user: socket.user,
        });

        console.log(`👋 User ${socket.user.id} left call ${roomName}`);
    };

    socket.on("call:leave-room", ({ projectId }) => {
        handleLeave(projectId);
    });

    // ------------------------------------------
    // DISCONNECT CLEANUP
    // ------------------------------------------
    socket.on("disconnect", () => {
        callRooms.forEach((roomPeers, numericProjectId) => {
            if (roomPeers.has(socket.id)) {
                roomPeers.delete(socket.id);
                const roomName = `call-project-${numericProjectId}`;
                socket.to(roomName).emit("call:user-left", {
                    socketId: socket.id,
                    user: socket.user,
                });
                if (roomPeers.size === 0) {
                    callRooms.delete(numericProjectId);
                }
            }
        });
    });
};
