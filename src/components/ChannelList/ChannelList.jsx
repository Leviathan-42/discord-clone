import React, { useState, useEffect } from 'react';
import { useServer } from '../../contexts/ServerContext';
import { useAuth } from '../../contexts/AuthContext';
import { 
  collection, 
  query, 
  where, 
  onSnapshot,
  addDoc 
} from 'firebase/firestore';
import { db } from '../../firebase';
import { HashtagIcon, SpeakerWaveIcon, PlusIcon } from '@heroicons/react/24/solid';
import CreateChannelModal from './CreateChannelModal';

const ChannelList = () => {
  const { activeServer, activeChannel, setActiveChannel } = useServer();
  const { currentUser } = useAuth();
  const [channels, setChannels] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    if (!activeServer) {
      setChannels([]);
      return;
    }

    const q = query(
      collection(db, 'channels'),
      where('serverId', '==', activeServer.id)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const channelList = [];
      querySnapshot.forEach((doc) => {
        channelList.push({ id: doc.id, ...doc.data() });
      });
      
      const sortedChannels = channelList.sort((a, b) => {
        if (a.type === 'text' && b.type === 'voice') return -1;
        if (a.type === 'voice' && b.type === 'text') return 1;
        return a.name.localeCompare(b.name);
      });
      
      setChannels(sortedChannels);
      
      if (sortedChannels.length > 0 && !activeChannel) {
        setActiveChannel(sortedChannels[0]);
      }
    });

    return () => unsubscribe();
  }, [activeServer]);

  const createChannel = async (name, type) => {
    if (!activeServer || !currentUser) return;

    const channelData = {
      name: name.toLowerCase().replace(/\s+/g, '-'),
      type,
      serverId: activeServer.id,
      createdAt: new Date().toISOString(),
      createdBy: currentUser.uid
    };

    await addDoc(collection(db, 'channels'), channelData);
  };

  const textChannels = channels.filter(channel => channel.type === 'text');
  const voiceChannels = channels.filter(channel => channel.type === 'voice');

  if (!activeServer) {
    return (
      <div className="w-60 bg-discord-dark flex items-center justify-center text-discord-gray">
        Select a server
      </div>
    );
  }

  return (
    <div className="w-60 bg-discord-dark flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-white font-semibold text-lg truncate">
          {activeServer.name}
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {textChannels.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold text-discord-gray uppercase tracking-wide">
              <span>Text Channels</span>
              <button
                onClick={() => setShowCreateModal(true)}
                className="p-1 hover:text-white"
              >
                <PlusIcon className="w-4 h-4" />
              </button>
            </div>
            {textChannels.map((channel) => (
              <div
                key={channel.id}
                className={`flex items-center px-2 py-1 mx-2 rounded cursor-pointer hover:bg-gray-600 ${
                  activeChannel?.id === channel.id ? 'bg-gray-600 text-white' : 'text-discord-gray'
                }`}
                onClick={() => setActiveChannel(channel)}
              >
                <HashtagIcon className="w-5 h-5 mr-2" />
                <span className="truncate">{channel.name}</span>
              </div>
            ))}
          </div>
        )}

        {voiceChannels.length > 0 && (
          <div>
            <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold text-discord-gray uppercase tracking-wide">
              <span>Voice Channels</span>
              <button
                onClick={() => setShowCreateModal(true)}
                className="p-1 hover:text-white"
              >
                <PlusIcon className="w-4 h-4" />
              </button>
            </div>
            {voiceChannels.map((channel) => (
              <div
                key={channel.id}
                className={`flex items-center px-2 py-1 mx-2 rounded cursor-pointer hover:bg-gray-600 ${
                  activeChannel?.id === channel.id ? 'bg-gray-600 text-white' : 'text-discord-gray'
                }`}
                onClick={() => setActiveChannel(channel)}
              >
                <SpeakerWaveIcon className="w-5 h-5 mr-2" />
                <span className="truncate">{channel.name}</span>
              </div>
            ))}
          </div>
        )}

        {channels.length === 0 && (
          <div className="text-center text-discord-gray mt-8">
            <p className="mb-4">No channels yet</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-discord-primary hover:bg-discord-secondary text-white px-4 py-2 rounded"
            >
              Create Channel
            </button>
          </div>
        )}
      </div>

      <div className="p-3 bg-gray-800 flex items-center">
        <div className="w-8 h-8 bg-discord-primary rounded-full flex items-center justify-center text-white font-semibold mr-2">
          {currentUser?.displayName?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">
            {currentUser?.displayName || 'User'}
          </p>
        </div>
      </div>

      {showCreateModal && (
        <CreateChannelModal 
          onClose={() => setShowCreateModal(false)}
          onCreate={createChannel}
        />
      )}
    </div>
  );
};

export default ChannelList;