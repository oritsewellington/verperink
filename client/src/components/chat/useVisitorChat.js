import { useCallback, useEffect, useRef, useState } from 'react';
import { createVisitorSocket } from '../../lib/socket.js';
import { playPing } from '../../lib/sound.js';

const PROFILE_KEY = 'vi_chat_profile';

const readProfile = () => {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY)) || null;
  } catch {
    return null;
  }
};

/**
 * All the live-chat logic for the visitor in one hook.
 * - connects once (after a short idle delay so it never slows the first paint)
 * - history comes back from the server, so the conversation survives refreshes and return visits
 * - optimistic sending with sent / failed states and retry
 */
export function useVisitorChat({ open }) {
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [agentOnline, setAgentOnline] = useState(false);
  const [agentTyping, setAgentTyping] = useState(false);
  const [unread, setUnread] = useState(0);
  const [profile, setProfileState] = useState(readProfile);

  const socketRef = useRef(null);
  const openRef = useRef(open);
  const profileRef = useRef(profile);
  const typingTimer = useRef(null);
  openRef.current = open;
  profileRef.current = profile;

  const ensureSocket = useCallback(() => {
    if (socketRef.current) return socketRef.current;
    const socket = createVisitorSocket();
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('chat:join', {}, (res) => {
        if (!res?.ok) return;
        setAgentOnline(res.agentOnline);
        // Keep anything still being sent, replace the rest with the saved history.
        setMessages((local) => [...res.messages, ...local.filter((m) => m.status === 'sending' || m.status === 'failed')]);
        if (!openRef.current) setUnread(res.conversation?.unreadForVisitor || 0);
        else socket.emit('chat:read');
        setLoaded(true);
      });
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setConnected(false));
    socket.on('chat:presence', ({ agentOnline: online }) => setAgentOnline(online));

    socket.on('chat:message', (msg) => {
      setMessages((list) => (list.some((m) => m.id === msg.id) ? list : [...list, msg]));
      if (msg.sender === 'agent') {
        setAgentTyping(false);
        if (openRef.current && document.visibilityState === 'visible') {
          socket.emit('chat:read');
        } else {
          setUnread((n) => n + 1);
          playPing();
        }
      }
    });

    socket.on('chat:typing', ({ typing }) => {
      setAgentTyping(Boolean(typing));
      clearTimeout(typingTimer.current);
      if (typing) typingTimer.current = setTimeout(() => setAgentTyping(false), 5000);
    });
    return socket;
  }, []);

  // Connect shortly after the page settles (or immediately once the visitor opens the chat).
  useEffect(() => {
    const t = setTimeout(ensureSocket, 1500);
    return () => clearTimeout(t);
  }, [ensureSocket]);

  useEffect(() => {
    if (!open) return;
    const socket = ensureSocket();
    setUnread(0);
    if (socket.connected) socket.emit('chat:read');
  }, [open, ensureSocket]);

  useEffect(
    () => () => {
      clearTimeout(typingTimer.current);
      socketRef.current?.disconnect();
      socketRef.current = null;
    },
    [],
  );

  const send = useCallback(
    (text) => {
      const clean = text.trim();
      if (!clean) return;
      const socket = ensureSocket();
      const clientId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setMessages((list) => [
        ...list,
        { id: clientId, sender: 'visitor', text: clean, createdAt: new Date().toISOString(), status: 'sending' },
      ]);
      const p = profileRef.current;
      socket.timeout(10000).emit('chat:message', { text: clean, name: p?.name, email: p?.email, clientId }, (err, res) => {
        if (err || !res?.ok) {
          setMessages((list) => list.map((m) => (m.id === clientId ? { ...m, status: 'failed' } : m)));
          return;
        }
        setMessages((list) => list.map((m) => (m.id === clientId ? { ...res.message, status: 'sent' } : m)));
      });
    },
    [ensureSocket],
  );

  const retry = useCallback(
    (msg) => {
      setMessages((list) => list.filter((m) => m.id !== msg.id));
      send(msg.text);
    },
    [send],
  );

  const sendTyping = useCallback((typing) => {
    socketRef.current?.emit('chat:typing', typing);
  }, []);

  const saveProfile = useCallback((p) => {
    setProfileState(p);
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
    } catch {
      /* private mode: the profile just won't persist */
    }
  }, []);

  return { messages, connected, loaded, agentOnline, agentTyping, unread, profile, saveProfile, send, retry, sendTyping };
}
