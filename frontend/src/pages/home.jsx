import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import Message from "../components/message";
import api from "../services/api";
import MarketFeed from "../components/marketFeed";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://forex-community-app.onrender.com");

export default function Home() {
  const navigate = useNavigate();
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState({
    "general-chat": [],
    "market-analysis": [],
    "private-team-updates": [],
    "live-signals": [],
    "one-on-one-request": [],
    "full-trading-course": [],
  });

  const [newMessage, setNewMessage] = useState("");
  const [activeRoom, setActiveRoom] = useState("general-chat");
  const [isUploading, setIsUploading] = useState(false);
  const [connectionCount, setConnectionCount] = useState(0);

  const token = localStorage.getItem("token");

  /* GET USER ID */
  const getUserId = () => {
    try {
      if (!token) return null;
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.userId;
    } catch {
      return null;
    }
  };

  /* AUTO SCROLL */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeRoom]);

  /* SOCKET */
  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket"], // Vercel doesn't support Socket.IO's polling transport
    });

    socketRef.current = socket;

    // Reload history on every (re)connect to pick up messages missed while offline
    socket.on("connect", () => setConnectionCount((count) => count + 1));

    socket.on("newMessage", (message) => {
      setMessages((prev) => ({
        ...prev,
        [message.room]: [...(prev[message.room] || []), message],
      }));
    });

    socket.on("messageDeleted", ({ _id, room }) => {
      setMessages((prev) => ({
        ...prev,
        [room]: prev[room].filter((msg) => msg._id !== _id),
      }));
    });

    return () => socket.disconnect();
  }, [navigate, token]);

  /* LOAD MESSAGES */
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const { data } = await api.get(`/messages?room=${activeRoom}`);
        setMessages((prev) => ({ ...prev, [activeRoom]: data }));
      } catch (err) {
        console.error("❌ Failed to load messages", err);
      }
    };
    loadMessages();
  }, [activeRoom, connectionCount]);

  /* SEND MESSAGE */
  const handleSend = () => {
    if (!newMessage.trim()) return;

    socketRef.current.emit("sendMessage", {
      text: newMessage,
      room: activeRoom,
      mediaUrl: null, // Text-only
    });

    setNewMessage("");
  };

  /* IMAGE UPLOAD (The optimized flow) */
  const handleImageUpload = async (file) => {
    if (!file || isUploading) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      alert("Only JPG and PNG allowed");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      // Upload to your new Multer endpoint
      const { data } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Emit only the URL string, not the file
      socketRef.current.emit("sendMessage", {
        text: "",
        room: activeRoom,
        mediaUrl: data.url, 
      });
    } catch (err) {
      console.error("Upload failed", err);
      alert("Image upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#05080f] text-green-200">
      {/* ROOM SWITCHER */}
      <div className="flex gap-2 p-2 border-b border-white/10 overflow-x-auto">
        {Object.keys(messages).map((room) => (
          <button
            key={room}
            onClick={() => setActiveRoom(room)}
            className={`px-3 py-1 rounded-md text-sm whitespace-nowrap ${
              activeRoom === room ? "bg-purple-500 text-white" : "bg-[#1b2030]"
            }`}
          >
            {room.replace(/-/g, " ")}
          </button>
        ))}
      </div>

      {activeRoom === "market-analysis" && <MarketFeed />}

      {/* MESSAGES */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages[activeRoom]?.map((msg) => (
          <Message
            key={msg._id}
            id={msg._id}
            user={msg.username}
            text={msg.text}
            mediaUrl={msg.mediaUrl} // Ensure your Message component uses this prop
            isOwn={msg.user === getUserId()}
            onDelete={(id) => socketRef.current.emit("deleteMessage", { id })}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT AREA */}
      <div className="p-3 border-t border-white/10 flex gap-2 items-end">
        <label className={`cursor-pointer bg-[#1b2030] px-3 py-2 rounded-md ${isUploading ? 'opacity-50' : ''}`}>
          {isUploading ? "..." : "📷"}
          <input
            type="file"
            className="hidden"
            onChange={(e) => handleImageUpload(e.target.files[0])}
            disabled={isUploading}
          />
        </label>

        <textarea
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type message..."
          className="flex-1 bg-[#101829] rounded-md px-3 py-2 resize-none outline-none"
        />

        <button onClick={handleSend} className="bg-purple-500 px-4 py-2 rounded-md text-white">
          Send
        </button>
      </div>
    </div>
  );
}