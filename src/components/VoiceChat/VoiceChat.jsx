import React, { useState, useRef, useEffect } from 'react';
import { useServer } from '../../contexts/ServerContext';
import { useAuth } from '../../contexts/AuthContext';
import { 
  ref, 
  push, 
  onValue, 
  off,
  remove,
  set
} from 'firebase/database';
import { rtdb } from '../../firebase';
import { 
  MicrophoneIcon, 
  VideoCameraIcon, 
  PhoneXMarkIcon,
  SpeakerWaveIcon,
  MicrophoneXMarkIcon,
  VideoCameraSlashIcon
} from '@heroicons/react/24/solid';
import Peer from 'simple-peer';

const VoiceChat = () => {
  const { activeChannel, activeServer } = useServer();
  const { currentUser } = useAuth();
  const [isInCall, setIsInCall] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(true);
  const [peers, setPeers] = useState({});
  const [localStream, setLocalStream] = useState(null);
  const [connectedUsers, setConnectedUsers] = useState([]);
  
  const localVideoRef = useRef(null);
  const peersRef = useRef({});

  useEffect(() => {
    if (!activeChannel || activeChannel.type !== 'voice') {
      leaveCall();
      return;
    }

    const usersRef = ref(rtdb, `voice/${activeChannel.id}/users`);
    
    const unsubscribe = onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const userList = Object.entries(data).map(([id, user]) => ({
          id,
          ...user
        }));
        setConnectedUsers(userList);
      } else {
        setConnectedUsers([]);
      }
    });

    return () => {
      off(usersRef, 'value', unsubscribe);
      leaveCall();
    };
  }, [activeChannel]);

  const joinCall = async () => {
    if (!activeChannel || !currentUser) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: !isVideoOff
      });

      setLocalStream(stream);
      setIsInCall(true);

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      const userRef = ref(rtdb, `voice/${activeChannel.id}/users/${currentUser.uid}`);
      await set(userRef, {
        name: currentUser.displayName || 'Unknown User',
        joinedAt: Date.now(),
        isMuted,
        isVideoOff
      });

      const signalRef = ref(rtdb, `voice/${activeChannel.id}/signals`);
      onValue(signalRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          Object.entries(data).forEach(([signalId, signal]) => {
            if (signal.to === currentUser.uid && signal.from !== currentUser.uid) {
              handleSignal(signal);
              remove(ref(rtdb, `voice/${activeChannel.id}/signals/${signalId}`));
            }
          });
        }
      });

      connectedUsers.forEach(user => {
        if (user.id !== currentUser.uid) {
          createPeer(user.id, true, stream);
        }
      });

    } catch (error) {
      console.error('Error joining call:', error);
      alert('Could not access microphone/camera. Please check your permissions.');
    }
  };

  const leaveCall = async () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }

    Object.values(peersRef.current).forEach(peer => {
      peer.destroy();
    });

    if (activeChannel && currentUser) {
      const userRef = ref(rtdb, `voice/${activeChannel.id}/users/${currentUser.uid}`);
      await remove(userRef);
    }

    setIsInCall(false);
    setLocalStream(null);
    setPeers({});
    peersRef.current = {};

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
  };

  const createPeer = (userId, initiator, stream) => {
    const peer = new Peer({
      initiator,
      trickle: false,
      stream
    });

    peer.on('signal', async (signal) => {
      const signalRef = ref(rtdb, `voice/${activeChannel.id}/signals`);
      await push(signalRef, {
        from: currentUser.uid,
        to: userId,
        signal,
        timestamp: Date.now()
      });
    });

    peer.on('stream', (remoteStream) => {
      setPeers(prev => ({
        ...prev,
        [userId]: { peer, stream: remoteStream }
      }));
    });

    peer.on('error', (error) => {
      console.error('Peer error:', error);
    });

    peersRef.current[userId] = peer;
    return peer;
  };

  const handleSignal = (signalData) => {
    const { from, signal } = signalData;
    
    let peer = peersRef.current[from];
    
    if (!peer) {
      peer = createPeer(from, false, localStream);
    }

    peer.signal(signal);
  };

  const toggleMute = async () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = isMuted;
      });
    }

    const newMuteState = !isMuted;
    setIsMuted(newMuteState);

    if (activeChannel && currentUser && isInCall) {
      const userRef = ref(rtdb, `voice/${activeChannel.id}/users/${currentUser.uid}/isMuted`);
      await set(userRef, newMuteState);
    }
  };

  const toggleVideo = async () => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => {
        track.enabled = isVideoOff;
      });
    }

    const newVideoState = !isVideoOff;
    setIsVideoOff(newVideoState);

    if (activeChannel && currentUser && isInCall) {
      const userRef = ref(rtdb, `voice/${activeChannel.id}/users/${currentUser.uid}/isVideoOff`);
      await set(userRef, newVideoState);
    }
  };

  if (!activeChannel || activeChannel.type !== 'voice') {
    return null;
  }

  return (
    <div className="flex-1 flex flex-col bg-discord-dark">
      <div className="p-4 border-b border-gray-700 bg-discord-dark">
        <div className="flex items-center">
          <SpeakerWaveIcon className="w-6 h-6 text-discord-gray mr-2" />
          <h3 className="text-white font-semibold">{activeChannel.name}</h3>
          <span className="ml-auto text-sm text-discord-gray">
            {connectedUsers.length} connected
          </span>
        </div>
      </div>

      <div className="flex-1 p-4">
        {isInCall ? (
          <div className="h-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-full">
              <div className="relative bg-gray-800 rounded-lg overflow-hidden">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  className={`w-full h-full object-cover ${isVideoOff ? 'hidden' : ''}`}
                />
                {isVideoOff && (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-16 h-16 bg-discord-primary rounded-full flex items-center justify-center text-white font-semibold text-xl">
                      {currentUser?.displayName?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  </div>
                )}
                <div className="absolute bottom-2 left-2 text-white text-sm">
                  You {isMuted && '(muted)'}
                </div>
              </div>

              {Object.entries(peers).map(([userId, peerData]) => {
                const user = connectedUsers.find(u => u.id === userId);
                return (
                  <div key={userId} className="relative bg-gray-800 rounded-lg overflow-hidden">
                    <video
                      ref={ref => {
                        if (ref && peerData.stream) {
                          ref.srcObject = peerData.stream;
                        }
                      }}
                      autoPlay
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 text-white text-sm">
                      {user?.name || 'Unknown'} {user?.isMuted && '(muted)'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <SpeakerWaveIcon className="w-16 h-16 text-discord-gray mx-auto mb-4" />
              <h3 className="text-xl text-white mb-2">Voice Channel</h3>
              <p className="text-discord-gray mb-6">
                Join the voice channel to talk with others
              </p>
              <button
                onClick={joinCall}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium"
              >
                Join Voice
              </button>
            </div>
          </div>
        )}
      </div>

      {isInCall && (
        <div className="p-4 bg-gray-800 flex justify-center space-x-4">
          <button
            onClick={toggleMute}
            className={`p-3 rounded-full ${
              isMuted ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'
            } text-white transition-colors`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? (
              <MicrophoneXMarkIcon className="w-5 h-5" />
            ) : (
              <MicrophoneIcon className="w-5 h-5" />
            )}
          </button>

          <button
            onClick={toggleVideo}
            className={`p-3 rounded-full ${
              isVideoOff ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'
            } text-white transition-colors`}
            title={isVideoOff ? 'Turn on video' : 'Turn off video'}
          >
            {isVideoOff ? (
              <VideoCameraSlashIcon className="w-5 h-5" />
            ) : (
              <VideoCameraIcon className="w-5 h-5" />
            )}
          </button>

          <button
            onClick={leaveCall}
            className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors"
            title="Leave call"
          >
            <PhoneXMarkIcon className="w-5 h-5" />
          </button>
        </div>
      )}

      {connectedUsers.length > 0 && (
        <div className="p-4 bg-gray-800 border-t border-gray-700">
          <h4 className="text-white font-medium mb-2">In Voice ({connectedUsers.length})</h4>
          <div className="space-y-2">
            {connectedUsers.map(user => (
              <div key={user.id} className="flex items-center text-discord-gray">
                <div className="w-6 h-6 bg-discord-primary rounded-full flex items-center justify-center text-white text-xs font-medium mr-2">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm">{user.name}</span>
                {user.isMuted && (
                  <MicrophoneXMarkIcon className="w-4 h-4 ml-2 text-red-500" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceChat;