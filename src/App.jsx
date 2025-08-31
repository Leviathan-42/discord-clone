import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ServerProvider } from './contexts/ServerContext';
import AuthContainer from './components/Auth/AuthContainer';
import ServerList from './components/ServerList/ServerList';
import ChannelList from './components/ChannelList/ChannelList';
import Chat from './components/Chat/Chat';
import VoiceChat from './components/VoiceChat/VoiceChat';
import { useServer } from './contexts/ServerContext';

const MainApp = () => {
  const { currentUser, logout } = useAuth();
  const { activeChannel } = useServer();

  if (!currentUser) {
    return <AuthContainer />;
  }

  return (
    <div className="h-screen flex bg-discord-dark text-white">
      <ServerList />
      <ChannelList />
      {activeChannel?.type === 'voice' ? <VoiceChat /> : <Chat />}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ServerProvider>
        <MainApp />
      </ServerProvider>
    </AuthProvider>
  );
}

export default App;
