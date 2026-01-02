// src/components/chat/ChatInterface.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Phone, Video, User, Star, Clock } from 'lucide-react';
import {io} from 'socket.io-client';
import toast from 'react-hot-toast';
import api, { astrologersAPI } from '../utils/api';
import styled from 'styled-components';

const ChatContainer = styled.div`
  display: flex;
  height: calc(100vh - 80px);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const ChatSidebar = styled.div`
  width: 300px;
  background: white;
  border-right: 1px solid #e5e7eb;
  overflow-y: auto;
`;

const ChatMain = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  background: linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%);
`;

const MessageBubble = styled(motion.div)`
  max-width: 70%;
  margin-bottom: 1rem;
  padding: 1rem;
  border-radius: 1rem;
  position: relative;

  ${props => props.isUser ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    margin-left: auto;
    border-bottom-right-radius: 0.25rem;
  ` : `
    background: white;
    color: #374151;
    margin-right: auto;
    border-bottom-left-radius: 0.25rem;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  `}
`;

const TypingIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 1rem;
  background: white;
  border-radius: 1rem;
  width: fit-content;
  margin-bottom: 1rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);

  .dot {
    width: 8px;
    height: 8px;
    background: #667eea;
    border-radius: 50%;
    animation: bounce 1.4s infinite ease-in-out both;
    
    &:nth-child(1) { animation-delay: -0.32s; }
    &:nth-child(2) { animation-delay: -0.16s; }
    &:nth-child(3) { animation-delay: 0s; }
  }

  @keyframes bounce {
    0%, 80%, 100% { transform: scale(0); }
    40% { transform: scale(1); }
  }
`;

const ChatInterface = ({ chatId, astrologerId }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [astrologer, setAstrologer] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [chatSession, setChatSession] = useState(null);
  const socketRef = useRef();
  const messagesEndRef = useRef();
// 1️⃣ socket init – RUN ONCE
useEffect(() => {
  socketRef.current = io(
    import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
  );

  socketRef.current.on('receive_message', handleNewMessage);
  socketRef.current.on('typing', () => setIsTyping(true));

  return () => {
    socketRef.current.disconnect();
  };
}, []);



  useEffect(() => {
    // Join chat room
    
    if (chatSession?._id && socketRef.current) {
      socketRef.current.emit('join_chat', chatSession._id);
    }

    // Fetch astrologer details
    if (astrologerId){
      fetchAstrologer();
    }
    
    // Fetch chat history if chatId exists
    if (chatId) {
      fetchChatHistory();
    } else if (astrologerId) {
      startNewChat();
    }

  
  }, [chatSession]);

  const fetchAstrologer = async () => {
    try {
      const response = await astrologersAPI.getById(astrologerId);
      setAstrologer(response.data);
    } catch (error) {
      console.error('Error fetching astrologer:', error);
    }
  };

  const startNewChat = async () => {
    try {
      const response = await api.post('/chat/start', { astrologerId });
      setChatSession(response.data.chat);
      // room join will happen in the effect watching chatSession
    } catch (error) {
      console.error('Error starting chat:', error);
    }
  };

  const fetchChatHistory = async () => {
    try {
      const response = await api.get(`/chat/${chatId}`);
      setMessages(response.data.chat.messages);
      setChatSession(response.data.chat);
    } catch (error) {
      console.error('Error fetching chat history:', error);
    }
  };

  const handleNewMessage = (data) => {
    setMessages(prev => [...prev, {
      sender: data.sender,
      message: data.message,
      timestamp: new Date(data.timestamp),
      astrologerName: data.astrologerName,
      astrologerImage: data.astrologerImage
    }]);
    setIsTyping(false);
  };

  // Emit typing when input changes
  const handleInputChange = (e) => {
    setInputMessage(e.target.value);
    if (chatSession?._id) {
      socketRef.current.emit('typing', { chatId: chatSession._id });
    }
  };

  const handleTyping = () => {
    setIsTyping(true);
  }

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;
    if (!chatSession?._id) {
      toast.error('Chat session is not ready. Please try again.');
      return;
    }

    const newMessage = {
      sender: 'user',
      message: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputMessage('');
    
    // Emit typing indicator

    socketRef.current.emit('typing', { chatId: chatSession._id });

    try {
      await api.post(`/chat/${chatSession._id}/message`, { message: newMessage.message });
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const endChat = async () => {
    try {
      await api.post(`/chat/${chatSession._id}/end`);
      toast.success('Chat ended successfully');
    } catch (error) {
      console.error('Error ending chat:', error);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <ChatContainer>
      {/* Sidebar */}
      <ChatSidebar>
        {astrologer && (
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              <img 
                src={astrologer.profileImage} 
                alt={astrologer.name}
                loading="lazy"
                className="w-12 h-12 rounded-full object-cover border-2 border-yellow-500"
              />
              <div>
                <h3 className="font-bold">{astrologer.name}</h3>
                <div className="flex items-center gap-1">
                  <div className={`w-2 h-2 rounded-full ${astrologer.isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-sm text-gray-600">
                    {astrologer.isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Price:</span>
                <span className="font-bold">₹{astrologer.pricePerMinute}/min</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Experience:</span>
                <span>{astrologer.experience} years</span>
              </div>
              <div className="mt-4">
                <h4 className="font-bold mb-2">Expertise:</h4>
                <div className="flex flex-wrap gap-2">
                  {astrologer.expertise.map((exp, idx) => (
                    <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                      {exp}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Chat controls */}
        <div className="p-4">
          <div className="flex gap-2 mb-4">
            <button className="flex-1 flex items-center justify-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 px-4 rounded-lg transition-colors duration-300">
              <Phone size={18} />
              Audio Call
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300">
              <Video size={18} />
              Video Call
            </button>
          </div>
          
          <button 
            onClick={endChat}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 mb-4"
          >
            End Chat Session
          </button>
          
          <div className="bg-yellow-50 p-3 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-700">Session Duration:</span>
              <span className="font-bold">0:00</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Estimated Cost:</span>
              <span className="font-bold">₹0</span>
            </div>
          </div>
        </div>
      </ChatSidebar>

      {/* Main Chat Area */}
      <ChatMain>
        {/* Chat Header */}
        <div className="bg-white border-b px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src={astrologer?.profileImage} 
              alt={astrologer?.name}
              loading="lazy"
              className="w-10 h-10 rounded-full object-cover"
            />
            <div>
              <h2 className="font-bold text-lg">{astrologer?.name}</h2>
              <p className="text-sm text-gray-600">{astrologer?.specializations.join(', ')}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Star className="text-yellow-500 fill-current" size={20} />
              <span className="font-bold">{astrologer?.rating}</span>
              <span className="text-gray-500">({astrologer?.totalRatings})</span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <MessagesContainer>
          <AnimatePresence>
            {messages.map((msg, index) => (
              <MessageBubble
                key={index}
                isUser={msg.sender === 'user'}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {msg.sender === 'astrologer' && (
                  <div className="flex items-center gap-2 mb-2">
                    <img 
                      src={msg.astrologerImage || astrologer?.profileImage} 
                      alt={msg.astrologerName || astrologer?.name}
                      loading="lazy"
                      className="w-6 h-6 rounded-full"
                    />
                    <span className="font-bold text-sm">{msg.astrologerName || astrologer?.name}</span>
                  </div>
                )}
                <p>{msg.message}</p>
                <div className={`text-xs mt-2 ${msg.sender === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                  {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }): '...'}
                </div>
              </MessageBubble>
            ))}
          </AnimatePresence>

          {isTyping && (
            <TypingIndicator>
              <span className="text-sm text-gray-600 mr-2">Astrologer is typing</span>
              <div className="dot" />
              <div className="dot" />
              <div className="dot" />
            </TypingIndicator>
          )}

          <div ref={messagesEndRef} />
        </MessagesContainer>

        {/* Input Area */}
        <div className="bg-white border-t p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type your message here..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            />
            <button
              onClick={sendMessage}
              className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold px-6 rounded-lg transition-colors duration-300 flex items-center gap-2"
            >
              <Send size={20} />
              Send
            </button>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            Press Enter to send • Your message will be answered by a real astrologer
          </div>
        </div>
      </ChatMain>
    </ChatContainer>
  );
};

export default ChatInterface;