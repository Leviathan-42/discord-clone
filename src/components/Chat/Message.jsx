import React from 'react';

const Message = ({ message }) => {
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } else if (diffInHours < 48) {
      return `Yesterday at ${date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })}`;
    } else {
      return date.toLocaleDateString([], {
        month: '2-digit',
        day: '2-digit',
        year: '2-digit'
      }) + ` at ${date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })}`;
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="flex items-start space-x-3 hover:bg-gray-700 hover:bg-opacity-30 px-4 py-2 -mx-4 rounded">
      <div className="w-10 h-10 bg-discord-primary rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
        {getInitials(message.authorName)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline space-x-2">
          <span className="text-white font-semibold hover:underline cursor-pointer">
            {message.authorName || 'Unknown User'}
          </span>
          <span className="text-xs text-discord-gray">
            {formatTimestamp(message.timestamp)}
          </span>
        </div>
        <div className="text-discord-gray mt-1 break-words">
          {message.text}
        </div>
      </div>
    </div>
  );
};

export default Message;