// hooks/useSocket.js - CORRECT FORMAT
import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';

export const useSocket = () => {
  const [socket, setSocket] = useState(null);
  const socketRef = useRef(null);
 

  useEffect(() => {
    // const newSocket = io('https://wha.bukingmaster.com');
    const newSocket = io("http://192.168.1.26:3000")
    
    newSocket.on('connect', () => {
      console.log('✅ Socket connected:', newSocket.id);
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  return socket; 
};
