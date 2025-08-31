import React, { useState, useEffect, useRef } from 'react';
import { useServer } from '../../contexts/ServerContext';
import { useAuth } from '../../contexts/AuthContext';
import { 
  ref, 
  push, 
  onValue, 
  off,
  serverTimestamp 
} from 'firebase/database';
import { rtdb } from '../../firebase';
import { PaperAirplaneIcon } from '@heroicons/react/24/solid';
import Message from './Message';

const Chat = () => {
  const { activeChannel, activeServer } = useServer();
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!activeChannel) {
      setMessages([]);
      return;
    }

    const messagesRef = ref(rtdb, `messages/${activeChannel.id}`);
    
    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const messageList = Object.entries(data).map(([id, message]) => ({
          id,
          ...message
        }));
        messageList.sort((a, b) => a.timestamp - b.timestamp);
        setMessages(messageList);
      } else {
        setMessages([]);
      }
    });

    return () => off(messagesRef, 'value', unsubscribe);
  }, [activeChannel]);

  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() || !activeChannel || !currentUser) return;

    try {
      setLoading(true);
      
      const messageData = {
        text: newMessage.trim(),
        authorId: currentUser.uid,
        authorName: currentUser.displayName || 'Unknown User',
        timestamp: serverTimestamp(),
        channelId: activeChannel.id
      };

      const messagesRef = ref(rtdb, `messages/${activeChannel.id}`);
      await push(messagesRef, messageData);
      
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!activeChannel) {
    return (
      <div className="flex-1 flex items-center justify-center bg-discord-dark text-discord-gray">
        <div className="text-center">
          <h3 className="text-xl mb-2">Welcome to {activeServer?.name || 'Discord Clone'}!</h3>
          <p>Select a channel to start chatting</p>
        </div>
      </div>
    );
  }

  if (activeChannel.type === 'voice') {
    return (
      <div className="flex-1 flex items-center justify-center bg-discord-dark text-discord-gray">
        <div className="text-center">
          <h3 className="text-xl mb-2">Voice Channel: {activeChannel.name}</h3>
          <p>Voice/video calling feature coming soon!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-discord-dark">
      <div className="p-4 border-b border-gray-700 bg-discord-dark">
        <div className="flex items-center">
          <span className="text-discord-gray text-xl mr-2">#</span>
          <h3 className="text-white font-semibold">{activeChannel.name}</h3>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-discord-gray mt-8">
            <p className="text-lg mb-2">Welcome to #{activeChannel.name}!</p>
            <p>This is the start of the #{activeChannel.name} channel.</p>
          </div>
        ) : (
          messages.map((message) => (
            <Message key={message.id} message={message} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-discord-dark">
        <form onSubmit={sendMessage} className="flex">
          <div className="flex-1 relative">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={`Message #${activeChannel.name}`}
              className="w-full px-4 py-3 pr-12 bg-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-discord-primary placeholder-gray-400"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !newMessage.trim()}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-discord-gray hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <PaperAirplaneIcon className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Chat;