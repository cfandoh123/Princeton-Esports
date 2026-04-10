import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import useChatStore from '../stores/chatStore';
import useAuthStore from '../stores/authStore';
import './Chat.css';

export default function Chat() {
  const { conversationId } = useParams();
  const { user } = useAuthStore();
  const { conversations, fetchConversations, setActiveConversation, fetchMessages, sendMessage, messages } = useChatStore();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const activeId = conversationId ? parseInt(conversationId) : null;

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (activeId) {
      setActiveConversation(activeId);
      fetchMessages(activeId);
    }
    return () => setActiveConversation(null);
  }, [activeId, setActiveConversation, fetchMessages]);

  const activeMessages = messages.get(activeId) || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length]);

  const handleSend = () => {
    if (!input.trim() || !activeId) return;
    sendMessage(activeId, input.trim());
    setInput('');
  };

  const handleTyping = () => {};

  return (
    <div className="chat-page">
      <div className="chat-sidebar">
        <h2>Messages</h2>
        <div className="conv-list">
          {conversations.map(c => (
            <a
              key={c.id}
              href={`/chat/${c.id}`}
              className={`conv-item ${c.id === activeId ? 'active' : ''}`}
            >
              <span className="conv-name">{c.name || `Conversation ${c.id}`}</span>
              {c.last_message && <span className="conv-preview">{c.last_message}</span>}
              {c.unread_count > 0 && <span className="unread-badge">{c.unread_count}</span>}
            </a>
          ))}
          {conversations.length === 0 && (
            <p className="no-convs">No conversations yet. Message someone from their profile!</p>
          )}
        </div>
      </div>

      <div className="chat-main">
        {!activeId ? (
          <div className="chat-empty">Select a conversation to start chatting</div>
        ) : (
          <>
            <div className="chat-messages">
              {activeMessages.map(msg => (
                <div key={msg.id} className={`message ${msg.sender_id === user?.id ? 'own' : ''}`}>
                  {msg.sender_id !== user?.id && (
                    <span className="message-sender">{msg.sender_name || msg.sender_netid}</span>
                  )}
                  <div className="message-bubble">{msg.content}</div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div className="chat-input-bar">
              <input
                type="text"
                value={input}
                onChange={e => { setInput(e.target.value); handleTyping(); }}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="Type a message..."
              />
              <button className="btn btn-primary" onClick={handleSend}>Send</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
