'use client'
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaLock, FaComments } from 'react-icons/fa';

interface User {
  id: string;
  name: string;
  // Add other user properties as needed
}

interface Chat {
  id: string;
  bounty: { title: string } | string;
  // Add other chat properties
}

interface Message {
  id: string;
  sender: { user_name: string } | string;
  text: string;
  // Add other message properties
}

const ChatTestPage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [selectedChatId, setSelectedChatId] = useState('');
  const [message, setMessage] = useState('');
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch user data automatically on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/meapi`,
          { method: "GET" }
        );
        
        if (!response.ok) throw new Error("Network response was not ok");
        
        const data = await response.json();
        setUser(data.data || data.user);
      } catch (error) {
        console.error("Error fetching user data:", error);
        setError("Failed to load user data");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  // Fetch chats when user is available
  useEffect(() => {
    if (user?.id) {
      fetchChats();
    }
  }, [user]);

  const fetchChats = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/chatrooms/${user?.id}/chats`);
      setChats(response.data.docs);
      
      // Auto-select the first chat if only one exists
      if (response.data.docs.length === 1) {
        setSelectedChatId(response.data.docs[0].id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch messages when chat is selected
  useEffect(() => {
    if (selectedChatId) {
      fetchMessages();
    }
  }, [selectedChatId]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/chatrooms/${selectedChatId}/messages`);
      setMessages(response.data.docs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!message.trim() || !user?.id || !selectedChatId) return;

    try {
      setLoading(true);
      await axios.post(`/api/chatrooms/${selectedChatId}/send`, {
        text: message,
        senderId: user.id
      });
      
      setMessage('');
      fetchMessages(); // Refresh messages after sending
    } catch (err) {
      console.error('Send message error:', err.response?.data || err.message);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      padding: '30px', 
      fontFamily: 'Arial, sans-serif', 
      backgroundColor: '#f4f4f4', 
      minHeight: '100vh', 
      color: '#000'
    }}>
      <h1 style={{ marginBottom: '20px' }}>💬 Chat System</h1>

      {loading && <p>⏳ Loading...</p>}
      {error && <p style={{ color: 'red' }}>❌ Error: {error}</p>}

      {user && (
        <div style={{ marginBottom: '20px' }}>
          <p>Logged in as: <strong>{user.name}</strong> (ID: {user.id})</p>
        </div>
      )}

      {/* Show chat selection if chats exist */}
      {chats.length > 0 ? (
        <>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px' }}>📁 Select Chat:</label>
            <select 
              value={selectedChatId}
              onChange={(e) => setSelectedChatId(e.target.value)} 
              style={{ padding: '10px', width: '300px', borderRadius: '5px', marginBottom: '10px', color: '#000' }}
            >
              {chats.map(chat => (
                <option key={chat.id} value={chat.id}>
                  {typeof chat.bounty === 'object' ? chat.bounty.title : chat.bounty}
                </option>
              ))}
            </select>
          </div>

          {selectedChatId && (
            <div>
              <h2>💬 Messages</h2>
              <div style={{ 
                backgroundColor: '#fff', 
                border: '1px solid #ccc', 
                borderRadius: '10px', 
                padding: '15px', 
                height: '300px', 
                overflowY: 'scroll', 
                marginBottom: '15px' 
              }}>
                {messages.length === 0 ? (
                  <p style={{ color: '#666' }}>No messages yet. Start the conversation!</p>
                ) : (
                  messages.map(msg => (
                    <div key={msg.id} style={{ 
                      marginBottom: '10px',
                      textAlign: msg.sender === user?.id ? 'right' : 'left'
                    }}>
                      <div style={{ 
                        backgroundColor: msg.sender === user?.id ? '#007bff' : '#e9ecef',
                        color: msg.sender === user?.id ? '#fff' : '#000',
                        padding: '8px 12px', 
                        borderRadius: '8px', 
                        display: 'inline-block',
                        maxWidth: '70%'
                      }}>
                        <strong>{typeof msg.sender === 'object' ? msg.sender.user_name : msg.sender === user?.id ? 'You' : 'Other User'}:</strong>
                        <div style={{ marginTop: '4px' }}>{msg.text}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div>
                <textarea 
                  value={message} 
                  onChange={(e) => setMessage(e.target.value)} 
                  placeholder="Type your message..."
                  rows={3}
                  style={{ 
                    width: '100%', 
                    padding: '10px', 
                    borderRadius: '8px', 
                    border: '1px solid #ccc', 
                    marginBottom: '10px' 
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />
                <button 
                  onClick={sendMessage} 
                  disabled={!message.trim()} 
                  style={{ 
                    padding: '10px 15px', 
                    backgroundColor: '#17a2b8', 
                    color: '#fff', 
                    border: 'none', 
                    borderRadius: '5px' 
                  }}
                >
                  Send Message
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        // Show locked chat icon when no chats exist
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '300px',
          textAlign: 'center',
          backgroundColor: '#fff',
          borderRadius: '10px',
          padding: '20px',
          border: '1px solid #ddd'
        }}>
          <div style={{ fontSize: '48px', color: '#ccc', marginBottom: '20px' }}>
            <FaLock />
          </div>
          <div style={{ fontSize: '48px', color: '#ccc', marginBottom: '20px' }}>
            <FaComments />
          </div>
          <h3 style={{ marginBottom: '10px' }}>No Chat Room Available</h3>
          <p style={{ color: '#666' }}>
            You don't have any active chat rooms yet. Start a discussion by applying to a bounty or accepting an applicant.
          </p>
        </div>
      )}
    </div>
  );
};

export default ChatTestPage;