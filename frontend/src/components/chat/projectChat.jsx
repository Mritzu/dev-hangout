
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Send,
  Pencil,
  Trash2,
  Loader2,
  MessageCircle,
  Video,
} from "lucide-react";

import api from "../../api/axios";
import socket from "../../socket/socket.js";
import useAuthStore from "../../store/authStore";
import VideoCallModal from "../video/VideoCallModal";

export default function ProjectChat({ projectId }) {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [showVideoModal, setShowVideoModal] = useState(false);
  const user = useAuthStore((state) => state.user);

  const messagesContainerRef = useRef(null);
  const textareaRef = useRef(null);
  const shouldScrollToBottomRef = useRef(true);

  // Load messages
  const fetchMessages = useCallback(
    async (pageNumber = 1, append = false) => {
      if (!projectId) {
        setLoading(false);
        return;
      }

      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const response = await api.get(
          `/projects/${projectId}/chat/messages`,
          {
            params: {
              page: pageNumber,
              limit: 20,
            },
          }
        );

        const data = response.data.data;
        const newMessages = [...(data.messages || [])].reverse();

        if (append) {
          setMessages((prev) => [
            ...newMessages,
            ...prev,
          ]);
        } else {
          setMessages(newMessages);
        }

        setHasNextPage(
          Boolean(data.pagination?.hasNextPage)
        );

        setPage(pageNumber);

        if (!append) {
          shouldScrollToBottomRef.current = true;
        }
      } catch (error) {
        console.error("Error loading messages:", error);

        setError(
          error.response?.data?.message ||
            "Failed to load messages"
        );
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [projectId]
  );

  // Initial load
  useEffect(() => {
    if (!projectId) {
      setLoading(false);
      return;
    }

    setMessages([]);
    setPage(1);
    setHasNextPage(false);
    setLoading(true);
    shouldScrollToBottomRef.current = true;

    fetchMessages(1);
  }, [projectId, fetchMessages]);

  // Scroll to bottom after initial load or new messages
  useEffect(() => {
    if (!shouldScrollToBottomRef.current) return;

    const container = messagesContainerRef.current;

    if (container && !loading) {
      container.scrollTop = container.scrollHeight;
      shouldScrollToBottomRef.current = false;
    }
  }, [messages, loading]);

  // New message listener
  useEffect(() => {
    const handleNewMessage = (newMessage) => {
      setMessages((prev) => {
        const alreadyExists = prev.some(
          (msg) => String(msg.id) === String(newMessage.id)
        );

        if (alreadyExists) return prev;

        shouldScrollToBottomRef.current = true;

        return [...prev, newMessage];
      });
    };

    socket.on("new-project-message", handleNewMessage);

    return () => {
      socket.off("new-project-message", handleNewMessage);
    };
  }, []);

  // Updated message listener
  useEffect(() => {
    const handleMessageUpdated = (updatedMessage) => {
      setMessages((prev) =>
        prev.map((msg) =>
          String(msg.id) === String(updatedMessage.id)
            ? updatedMessage
            : msg
        )
      );
    };

    socket.on(
      "project-message-updated",
      handleMessageUpdated
    );

    return () => {
      socket.off(
        "project-message-updated",
        handleMessageUpdated
      );
    };
  }, []);

  // Deleted message listener
  useEffect(() => {
    const handleMessageDeleted = ({ messageId }) => {
      setMessages((prev) =>
        prev.filter(
          (msg) => String(msg.id) !== String(messageId)
        )
      );
    };

    socket.on(
      "project-message-deleted",
      handleMessageDeleted
    );

    return () => {
      socket.off(
        "project-message-deleted",
        handleMessageDeleted
      );
    };
  }, []);

  // Connect and join project
  useEffect(() => {
    if (!projectId) return;

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Authentication token not found");
      return;
    }

    const numericProjectId = Number(projectId);

    if (
      !Number.isInteger(numericProjectId) ||
      numericProjectId <= 0
    ) {
      setError("Invalid project ID");
      return;
    }

    socket.auth = { token };

    const joinProject = () => {
      socket.emit(
        "join-project",
        numericProjectId,
        (response) => {
          if (!response?.success) {
            setError(
              response?.message ||
                "Failed to join project"
            );
          }
        }
      );
    };

    const handleConnect = () => {
      joinProject();
    };

    const handleConnectError = (socketError) => {
      console.error(
        "PROJECT CHAT SOCKET ERROR:",
        socketError
      );

      setError("Unable to connect to real-time chat");
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);

    if (socket.connected) {
      joinProject();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);

      if (socket.connected) {
        socket.emit("leave-project", numericProjectId);
      }
    };
  }, [projectId]);

  // Load older messages
  const loadOlderMessages = async () => {
    if (loadingMore || !hasNextPage) return;

    const container = messagesContainerRef.current;
    const previousScrollHeight = container?.scrollHeight || 0;
    const previousScrollTop = container?.scrollTop || 0;

    shouldScrollToBottomRef.current = false;

    await fetchMessages(page + 1, true);

    requestAnimationFrame(() => {
      if (!container) return;

      const newScrollHeight = container.scrollHeight;

      container.scrollTop =
        newScrollHeight -
        previousScrollHeight +
        previousScrollTop;
    });
  };

  // Send message
  const handleSendMessage = async (event) => {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || sending) return;

    if (!socket.connected) {
      setError(
        "Chat is not connected. Please wait a moment and try again."
      );
      return;
    }

    try {
      setSending(true);
      setError(null);

      await api.post(
        `/projects/${projectId}/chat/messages`,
        {
          message: trimmedMessage,
        }
      );

      setMessage("");

      if (textareaRef.current) {
        textareaRef.current.style.height = "44px";
      }

      shouldScrollToBottomRef.current = true;
    } catch (error) {
      console.error("Error sending message:", error);

      setError(
        error.response?.data?.message ||
          "Failed to send message"
      );
    } finally {
      setSending(false);
    }
  };

  // Edit message
  const handleEditMessage = async (messageId) => {
    const trimmedText = editingText.trim();

    if (!trimmedText) return;

    try {
      setError(null);

      await api.patch(
        `/projects/${projectId}/chat/messages/${messageId}`,
        {
          message: trimmedText,
        }
      );

      setEditingMessageId(null);
      setEditingText("");
    } catch (error) {
      console.error("Error editing message:", error);

      setError(
        error.response?.data?.message ||
          "Failed to edit message"
      );
    }
  };

  // Delete message
  const handleDeleteMessage = async (messageId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this message?"
    );

    if (!confirmed) return;

    try {
      setError(null);

      await api.delete(
        `/projects/${projectId}/chat/messages/${messageId}`
      );
    } catch (error) {
      console.error("Error deleting message:", error);

      setError(
        error.response?.data?.message ||
          "Failed to delete message"
      );
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[420px] h-[calc(100dvh-100px)] max-h-[900px] items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50">
            <Loader2
              size={25}
              className="animate-spin text-[#4338CA]"
            />
          </div>

          <p className="text-sm font-medium text-slate-500">
            Loading project chat...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-100px)] min-h-[420px] max-h-[900px] w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 px-4 py-4 sm:px-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
          <MessageCircle
            size={21}
            className="text-[#4338CA]"
          />
        </div>

        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Project Chat
          </h2>

          <p className="mt-0.5 text-xs text-slate-500">
            Project conversation
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowVideoModal(true)}
            className="ef-split-btn ef-split-btn-primary"
          >
            <span className="ef-label text-xs py-1.5 px-3">START VIDEO CALL</span>
            <span className="ef-icon py-1.5 px-2">
              <Video size={14} strokeWidth={2.5} />
            </span>
          </button>
        </div>
      </header>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex shrink-0 items-start gap-2 border-b border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700 sm:px-5"
        >
          <span className="min-w-0 flex-1">{error}</span>

          <button
            type="button"
            onClick={() => setError(null)}
            className="shrink-0 font-medium underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5 sm:px-5 sm:py-6"
      >
        {hasNextPage && (
          <div className="mb-5 flex justify-center">
            <button
              type="button"
              onClick={loadOlderMessages}
              disabled={loadingMore}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingMore && (
                <Loader2
                  size={14}
                  className="animate-spin"
                />
              )}

              {loadingMore
                ? "Loading messages..."
                : "Load older messages"}
            </button>
          </div>
        )}

        {messages.length === 0 ? (
          <div className="flex h-full min-h-[220px] flex-col items-center justify-center px-4 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
              <MessageCircle
                size={30}
                strokeWidth={1.8}
                className="text-[#4338CA]"
              />
            </div>

            <h3 className="text-base font-semibold text-slate-800">
              No messages yet
            </h3>

            <p className="mt-1.5 max-w-xs text-sm leading-6 text-slate-500">
              Start the conversation. Send a message to your
              project members.
            </p>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
            {messages.map((msg) => (
              <MessageItem
                key={msg.id}
                message={msg}
                editingMessageId={editingMessageId}
                editingText={editingText}
                setEditingText={setEditingText}
                setEditingMessageId={setEditingMessageId}
                onEdit={handleEditMessage}
                onDelete={handleDeleteMessage}
              />
            ))}
          </div>
        )}
      </div>

      {/* Message input */}
      <form
        onSubmit={handleSendMessage}
        className="shrink-0 border-t border-slate-200 bg-white p-3 sm:p-4"
      >
        <div className="flex items-end gap-2 sm:gap-3">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);

              const textarea = textareaRef.current;

              if (textarea) {
                textarea.style.height = "44px";
                textarea.style.height = `${Math.min(
                  textarea.scrollHeight,
                  128
                )}px`;
              }
            }}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                handleSendMessage(event);
              }
            }}
            placeholder="Write a message..."
            aria-label="Write a message"
            rows={1}
            className="min-h-[44px] max-h-32 min-w-0 flex-1 resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-5 text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#4338CA] focus:ring-2 focus:ring-indigo-100"
          />

          <button
            type="submit"
            disabled={sending || !message.trim()}
            aria-label="Send message"
            title="Send message"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4338CA] text-white shadow-sm transition hover:bg-[#3730A3] focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
          >
            {sending ? (
              <Loader2
                size={18}
                className="animate-spin"
              />
            ) : (
              <Send size={18} />
            )}
          </button>
        </div>

        <p className="mt-2 hidden px-1 text-[11px] text-slate-400 sm:block">
          Press Enter to send · Shift + Enter for a new line
        </p>
      </form>

      {/* Video Call Modal */}
      <VideoCallModal
        open={showVideoModal}
        onClose={() => setShowVideoModal(false)}
        projectId={projectId}
        projectName={`Project #${projectId}`}
        currentUser={user}
      />
    </div>
  );
}

// Message item
function MessageItem({
  message,
  editingMessageId,
  editingText,
  setEditingText,
  setEditingMessageId,
  onEdit,
  onDelete,
}) {
  const currentUserId = Number(
    localStorage.getItem("userId")
  );

  const isOwnMessage =
    Number(message.sender_id) === currentUserId;

  const isEditing = editingMessageId === message.id;

  const formattedTime = new Date(
    message.created_at
  ).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={`flex min-w-0 ${
        isOwnMessage ? "justify-end" : "justify-start"
      }`}
    >
      <div className="group relative min-w-0 max-w-[88%] sm:max-w-[75%]">
        {!isOwnMessage && (
          <p className="mb-1.5 ml-1 text-xs font-semibold text-slate-600">
            {message.sender_name || "Project member"}
          </p>
        )}

        <div
          className={`rounded-2xl px-4 py-3 ${
            isOwnMessage
              ? "rounded-br-md bg-[#4338CA] text-white"
              : "rounded-bl-md border border-slate-200 bg-slate-50 text-slate-800"
          }`}
        >
          {isEditing ? (
            <div className="min-w-[200px] sm:min-w-[260px]">
              <textarea
                value={editingText}
                onChange={(event) =>
                  setEditingText(event.target.value)
                }
                rows={3}
                autoFocus
                className="w-full resize-none rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none focus:border-[#4338CA] focus:ring-2 focus:ring-indigo-100"
              />

              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingMessageId(null);
                    setEditingText("");
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => onEdit(message.id)}
                  disabled={!editingText.trim()}
                  className="rounded-lg bg-[#4338CA] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#3730A3] disabled:opacity-50"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <p className="whitespace-pre-wrap break-words text-sm leading-6">
              {message.message}
            </p>
          )}
        </div>

        <div
          className={`mt-1.5 flex items-center gap-2 px-1 ${
            isOwnMessage ? "justify-end" : "justify-start"
          }`}
        >
          <span className="text-[10px] text-slate-400">
            {formattedTime}
          </span>

          {isOwnMessage && !isEditing && (
            <div className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              <button
                type="button"
                onClick={() => {
                  setEditingMessageId(message.id);
                  setEditingText(message.message || "");
                }}
                className="rounded-md p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-[#4338CA]"
                title="Edit message"
                aria-label="Edit message"
              >
                <Pencil size={13} />
              </button>

              <button
                type="button"
                onClick={() => onDelete(message.id)}
                className="rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                title="Delete message"
                aria-label="Delete message"
              >
                <Trash2 size={13} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
