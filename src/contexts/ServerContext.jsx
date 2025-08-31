import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';

const ServerContext = createContext();

export const useServer = () => {
  const context = useContext(ServerContext);
  if (!context) {
    throw new Error('useServer must be used within a ServerProvider');
  }
  return context;
};

export const ServerProvider = ({ children }) => {
  const [servers, setServers] = useState([]);
  const [activeServer, setActiveServer] = useState(null);
  const [activeChannel, setActiveChannel] = useState(null);
  const { currentUser } = useAuth();

  const createServer = async (name, description) => {
    if (!currentUser) return;

    const serverData = {
      name,
      description,
      owner: currentUser.uid,
      members: [currentUser.uid],
      createdAt: new Date().toISOString(),
      channels: []
    };

    const docRef = await addDoc(collection(db, 'servers'), serverData);
    
    const defaultChannel = {
      name: 'general',
      type: 'text',
      serverId: docRef.id,
      createdAt: new Date().toISOString()
    };
    
    const channelRef = await addDoc(collection(db, 'channels'), defaultChannel);
    
    await updateDoc(docRef, {
      channels: [channelRef.id]
    });

    return docRef.id;
  };

  const joinServer = async (serverId) => {
    if (!currentUser) return;

    const serverRef = doc(db, 'servers', serverId);
    await updateDoc(serverRef, {
      members: arrayUnion(currentUser.uid)
    });
  };

  const leaveServer = async (serverId) => {
    if (!currentUser) return;

    const serverRef = doc(db, 'servers', serverId);
    await updateDoc(serverRef, {
      members: arrayRemove(currentUser.uid)
    });
  };

  useEffect(() => {
    if (!currentUser) {
      setServers([]);
      return;
    }

    const q = query(
      collection(db, 'servers'),
      where('members', 'array-contains', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const serverList = [];
      querySnapshot.forEach((doc) => {
        serverList.push({ id: doc.id, ...doc.data() });
      });
      setServers(serverList);
      
      if (serverList.length > 0 && !activeServer) {
        setActiveServer(serverList[0]);
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  const value = {
    servers,
    activeServer,
    setActiveServer,
    activeChannel,
    setActiveChannel,
    createServer,
    joinServer,
    leaveServer
  };

  return (
    <ServerContext.Provider value={value}>
      {children}
    </ServerContext.Provider>
  );
};