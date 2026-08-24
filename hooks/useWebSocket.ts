import { useEffect, useState, useRef } from 'react';
import { websocketService } from '@/services/websocket.service';

export const useWebSocket = (
  onMessage?: (message: any) => void,
  onPresence?: (presence: any) => void
) => {
  const [connected, setConnected] = useState(false);
  const messageSubRef = useRef<any>(null);
  const presenceSubRef = useRef<any>(null);
  const onMessageRef = useRef(onMessage);
  const onPresenceRef = useRef(onPresence);

  // Update ref khi callback thay đổi
  useEffect(() => {
    onMessageRef.current = onMessage;
    onPresenceRef.current = onPresence;
  }, [onMessage, onPresence]);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    websocketService.connect(token, () => {
      setConnected(true);

      messageSubRef.current = websocketService.subscribe(
        '/user/queue/messages',
        (message) => onMessageRef.current?.(message)
      );

      presenceSubRef.current = websocketService.subscribe(
        '/topic/presence',
        (presence) => onPresenceRef.current?.(presence)
      );
    });

    return () => {
      messageSubRef.current?.unsubscribe();
      presenceSubRef.current?.unsubscribe();
      websocketService.disconnect();
      setConnected(false);
    };
  }, []);

  return { connected };
};
