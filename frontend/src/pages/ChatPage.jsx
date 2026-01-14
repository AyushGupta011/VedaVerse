import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";

const ChatPage = ({ astrologer, birthDetails, onBack, onSend, messages }) => {
  const [message, setMessage] = useState("");
  const suggestions = [
    "Love life mein aage kya chances hain?",
    "Relationship ko strong karne ke liye kya karoon?",
    "Right time kab aayega?",
  ];

  const containerRef = useRef(null);

  useEffect(() => {
    containerRef.current?.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;
    onSend(message);
    setMessage("");
  };

  return (
    <div className="w-full h-screen flex flex-col bg-[#fbeedc] relative">

      {/* HEADER */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white shadow-sm sticky top-0 z-50">
        <button onClick={onBack}>
          <ArrowLeft size={22} />
        </button>

        <img
          src={astrologer?.image}
          alt=""
          className="h-10 w-10 rounded-full object-cover"
        />

        <div className="flex flex-col">
          <span className="font-semibold text-[17px]">{astrologer?.name}</span>
          <span className="text-green-500 text-sm">online</span>
        </div>
      </div>

      {/* CHAT BODY */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto px-4 py-3 bg-[url('/pattern.png')] bg-repeat"
      >
        {/* BIRTH DETAILS BOX */}
        <div className="flex justify-end mb-4">
          <div className="bg-[#f8c98a] px-4 py-3 rounded-xl w-fit text-sm shadow">
            <b>My Details:</b> <br />
            Date of Birth: {birthDetails.dob} <br />
            Time of Birth: {birthDetails.time} <br />
            Place of Birth: {birthDetails.place}
            <div className="text-[11px] mt-1 text-right opacity-70">
              {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </div>
          </div>
        </div>

        {/* CHAT MESSAGES */}
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex my-2 ${msg.sender === "assistant" ? "justify-start" : "justify-end"}`}
          >
            <div
              className={`max-w-[70%] p-3 rounded-xl shadow text-[15px] leading-relaxed ${
                msg.sender === "assistant"
                  ? "bg-white"
                  : "bg-[#d9edff]"
              }`}
            >
              {msg.text}
              <div className="text-[11px] mt-1 text-right opacity-50">
                {msg.time}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* INPUT SECTION */}
      <div className="px-4 pb-3 bg-white shadow-xl">
        <div className="flex items-center gap-2 border rounded-full px-4 py-2">
          <input
            type="text"
            placeholder="Type a message"
            className="flex-1 outline-none"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button
            onClick={handleSend}
            className="p-2 bg-[#e6edf5] rounded-full"
          >
            ➤
          </button>
        </div>

        {/* Suggestions */}
        <div className="flex overflow-x-auto gap-2 mt-3">
          {suggestions.map((text, i) => (
            <button
              key={i}
              onClick={() => onSend(text)}
              className="whitespace-nowrap bg-[#fff3d4] px-4 py-2 rounded-full text-sm"
            >
              {text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
