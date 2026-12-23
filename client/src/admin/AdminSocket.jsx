import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { createAdminSocket } from '../lib/socket.js';
import { playPing } from '../lib/sound.js';

const Ctx = createContext({ socket: null, connected: false });
export const useAdminSocket = () => useContext(Ctx);

/** One shared realtime connection for the whole dashboard. */
export function AdminSocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const queryClient = useQueryClient();
  const qc = useRef(queryClient);

  useEffect(() => {
    const s = createAdminSocket();
    setSocket(s);
    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));
    s.on('chat:message', ({ message }) => {
      if (message.sender === 'visitor') playPing();
      qc.current.invalidateQueries({ queryKey: ['admin', 'stats'] });
    });
    return () => {
      s.disconnect();
    };
  }, []);

  return <Ctx.Provider value={{ socket, connected }}>{children}</Ctx.Provider>;
}
