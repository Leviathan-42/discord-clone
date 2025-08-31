import React, { useState } from 'react';
import { XMarkIcon, HashtagIcon, SpeakerWaveIcon } from '@heroicons/react/24/solid';

const CreateChannelModal = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('text');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setLoading(true);
      await onCreate(name.trim(), type);
      onClose();
    } catch (error) {
      console.error('Error creating channel:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Create Channel</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Channel Type
            </label>
            <div className="space-y-2">
              <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  value="text"
                  checked={type === 'text'}
                  onChange={(e) => setType(e.target.value)}
                  className="mr-3"
                />
                <HashtagIcon className="w-5 h-5 mr-2 text-gray-500" />
                <div>
                  <div className="font-medium text-gray-900">Text</div>
                  <div className="text-sm text-gray-500">Send messages, images, and more</div>
                </div>
              </label>
              <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  value="voice"
                  checked={type === 'voice'}
                  onChange={(e) => setType(e.target.value)}
                  className="mr-3"
                />
                <SpeakerWaveIcon className="w-5 h-5 mr-2 text-gray-500" />
                <div>
                  <div className="font-medium text-gray-900">Voice</div>
                  <div className="text-sm text-gray-500">Hang out together with voice and video</div>
                </div>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Channel Name
            </label>
            <div className="relative">
              {type === 'text' ? (
                <HashtagIcon className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              ) : (
                <SpeakerWaveIcon className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              )}
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-discord-primary text-gray-900"
                placeholder="Enter channel name"
              />
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {type === 'text' 
                ? 'Use lowercase letters, numbers, and dashes' 
                : 'Channel name will be converted to lowercase'
              }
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
              disabled={loading || !name.trim()}
              className="px-4 py-2 bg-discord-primary hover:bg-discord-secondary text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Channel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateChannelModal;