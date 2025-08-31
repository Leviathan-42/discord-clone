import React, { useState } from 'react';
import { useServer } from '../../contexts/ServerContext';
import { XMarkIcon } from '@heroicons/react/24/solid';

const JoinServerModal = ({ onClose }) => {
  const [serverId, setServerId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { joinServer } = useServer();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!serverId.trim()) return;

    try {
      setLoading(true);
      setError('');
      await joinServer(serverId.trim());
      onClose();
    } catch (error) {
      setError('Failed to join server. Please check the server ID.');
      console.error('Error joining server:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Join Server</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Server ID
            </label>
            <input
              type="text"
              value={serverId}
              onChange={(e) => setServerId(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-discord-primary text-gray-900"
              placeholder="Enter server ID"
            />
            <p className="text-sm text-gray-500 mt-1">
              Ask the server owner for the server ID
            </p>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !serverId.trim()}
              className="px-4 py-2 bg-discord-primary hover:bg-discord-secondary text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Joining...' : 'Join Server'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JoinServerModal;