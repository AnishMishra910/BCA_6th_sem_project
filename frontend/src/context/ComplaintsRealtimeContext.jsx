import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { io } from "socket.io-client";
import { API_BASE } from "../config/api";
import { COMPLAINTS_CHANGED_EVENT } from "../constants/realtimeEvents";

const ComplaintsRealtimeContext = createContext(null);

export function ComplaintsRealtimeProvider({ children }) {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const s = io(new URL(API_BASE).origin, {
      transports: ["websocket"],
      auth: {
        token: localStorage.getItem("token"),
      },
    });
    setSocket(s);
    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, []);

  const value = useMemo(() => ({ socket }), [socket]);

  return (
    <ComplaintsRealtimeContext.Provider value={value}>
      {children}
    </ComplaintsRealtimeContext.Provider>
  );
}

export function useComplaintsRealtimeSocket() {
  const ctx = useContext(ComplaintsRealtimeContext);
  if (!ctx) {
    throw new Error(
      "useComplaintsRealtimeSocket must be used within ComplaintsRealtimeProvider",
    );
  }
  return ctx.socket;
}

/**
 * Subscribe to server "complaints changed" broadcasts. Handler is always the latest
 * callback without re-attaching the socket listener every render.
 */
export function useOnComplaintsChanged(handler) {
  const socket = useComplaintsRealtimeSocket();
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!socket) return;

    const listener = (payload) => {
      handlerRef.current?.(payload);
    };

    socket.on(COMPLAINTS_CHANGED_EVENT, listener);
    return () => {
      socket.off(COMPLAINTS_CHANGED_EVENT, listener);
    };
  }, [socket]);
}
