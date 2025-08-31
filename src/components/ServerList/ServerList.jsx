import React, { useState } from 'react';
import { useServer } from '../../contexts/ServerContext';
import { PlusIcon } from '@heroicons/react/24/solid';
import CreateServerModal from './CreateServerModal';
import JoinServerModal from './JoinServerModal';

const ServerList = () => {
  const { servers, activeServer, setActiveServer } = useServer();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);

  return (
    <div className="w-18 bg-discord-darker flex flex-col items-center py-3 space-y-2">
      {servers.map((server) => (
        <div
          key={server.id}
          className={`w-12 h-12 rounded-full bg-discord-gray hover:bg-discord-primary cursor-pointer flex items-center justify-center text-white font-semibold transition-all duration-200 ${
            activeServer?.id === server.id ? 'bg-discord-primary' : ''
          }`}
          onClick={() => setActiveServer(server)}
          title={server.name}
        >
          {server.name.charAt(0).toUpperCase()}
        </div>
      ))}
      
      <div className="w-12 h-12 rounded-full bg-discord-dark hover:bg-green-600 cursor-pointer flex items-center justify-center text-green-500 hover:text-white transition-all duration-200 border-2 border-dashed border-green-500 hover:border-green-600">
        <button
          onClick={() => setShowCreateModal(true)}
          title="Create Server"
        >
          <PlusIcon className="w-6 h-6" />
        </button>
      </div>

      <div className="w-12 h-12 rounded-full bg-discord-dark hover:bg-blue-600 cursor-pointer flex items-center justify-center text-blue-500 hover:text-white transition-all duration-200">
        <button
          onClick={() => setShowJoinModal(true)}
          title="Join Server"
          className="text-xl font-bold"
        >
          +
        </button>
      </div>

      {showCreateModal && (
        <CreateServerModal onClose={() => setShowCreateModal(false)} />
      )}
      
      {showJoinModal && (
        <JoinServerModal onClose={() => setShowJoinModal(false)} />
      )}
    </div>
  );
};

export default ServerList;