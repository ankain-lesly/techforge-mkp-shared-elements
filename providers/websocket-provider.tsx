/**
 * Module: WebSocketProvider
 * Role: Socket.io client for realtime driver events.
 * Auth: socket handshake uses getAccessToken() — same source as REST (token-manager).
 */

import { getAccessToken } from "@/@package/shared/lib/auth/token-manager";
import { useAuth } from "@/@package/shared/stores/auth-store";
import { env } from "@/config/env";
import { SOCKET_EVENT_EMIT, SOCKET_EVENT_LISTEN } from "@/types";
import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState, type AppStateStatus } from "react-native";
import { default as io, type Socket } from "socket.io-client";

const logSocket = (...args: any[]) => {
  log("🍟 :: WEBSOCKET ::", ...args);
};

interface WebSocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  emit: (
    event: SOCKET_EVENT_EMIT,
    data: any,
    callback?: (data: any) => void,
  ) => void;
  on: (event: SOCKET_EVENT_LISTEN, cb: (data: any) => void) => void;
  off: (event: SOCKET_EVENT_LISTEN) => void;
  removeListener: (listenerName: string) => void;
  disconnect: () => void;
  reconnect: () => void;
}

const WebSocketContext = createContext<WebSocketContextType>({
  socket: null,
  isConnected: false,
  emit: () => {},
  on: () => {},
  off: () => {},
  removeListener: () => {},
  disconnect: () => {},
  reconnect: () => {},
});

export const WebSocketProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { user, isAuthenticated } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const createSocket = useCallback(() => {
    const socketUrl = env.APP_SOCKET_URL;
    let disposed = false;
    let cleanupSocket: (() => void) | undefined;

    void (async () => {
      const token = await getAccessToken();
      if (disposed || !socketUrl || !user?.id || !token) return;

      logSocket("Setting up WebSocket:", socketUrl);

      if (socketRef.current?.connected) {
        logSocket("🍟 WebSocket already connected, skipping re-init.");
        return;
      }

      const newSocket = io(socketUrl, {
        transports: ["websocket"],
        reconnection: true,
        reconnectionAttempts: Infinity,
        auth: { token },
      });

      socketRef.current = newSocket;

      newSocket.on("connect", () => {
        logSocket("🍟 WebSocket Connected:", newSocket.id);
        setIsConnected(true);
      });

      newSocket.on("disconnect", () => {
        logSocket("🍟 WebSocket Disconnected");
        setIsConnected(false);
      });

      newSocket.on("connect_error", (err: any) => {
        logSocket("🍟 WebSocket Connection Error:", err?.message || err);
      });

      newSocket.on("reconnect_attempt", (attempt: number) => {
        logSocket("🍟 WebSocket Reconnect Attempt:", attempt);
      });

      newSocket.on("reconnect_failed", (err: any) => {
        logSocket("🍟 WebSocket Reconnect Failed:", err?.message || err);
      });

      const originalEmit = newSocket.emit.bind(newSocket);
      newSocket.emit = (eventName, ...args) => {
        logSocket("📤 WebSocket Event Sent:", eventName, { args });
        return originalEmit(eventName, ...args);
      };

      cleanupSocket = () => {
        logSocket("🍟 Cleaning up WebSocket...");
        newSocket.off("connect");
        newSocket.off("disconnect");
        newSocket.off("connect_error");
        newSocket.off("reconnect_attempt");
        newSocket.off("reconnect_failed");
        newSocket.disconnect();
        socketRef.current = null;
        setIsConnected(false);
      };
    })();

    return () => {
      disposed = true;
      cleanupSocket?.();
    };
  }, [user?.id]);

  useEffect(() => {
    const cleanup = createSocket();
    return cleanup;
  }, [user, isAuthenticated, createSocket]);

  const reconnect = async () => {
    const token = await getAccessToken();
    if (!env.APP_SOCKET_URL || !user?.id || !token) return;
    if (socketRef.current) {
      if (!socketRef.current.connected) {
        logSocket("🍟 Manual WebSocket reconnect");
        socketRef.current.connect();
      }
      return;
    }

    createSocket();
  };

  // Foreground/background handling — reconnect when app returns to foreground
  useEffect(() => {
    const handleAppState = async (nextState: AppStateStatus) => {
      const token = await getAccessToken();
      if (nextState === "active" && user?.id && token) {
        if (socketRef.current && !socketRef.current.connected) {
          logSocket("🍟 App returned to foreground — reconnecting WebSocket");
          socketRef.current.connect();
        }
      } else if (nextState === "background") {
        if (socketRef.current?.connected) {
          logSocket("🍟 App going to background — disconnecting WebSocket");
          socketRef.current.disconnect();
        }
      }
    };

    const subscription = AppState.addEventListener("change", handleAppState);
    return () => subscription.remove();
  }, [user, isAuthenticated]);

  // Web Socket Emit Event
  const emit = (event: SOCKET_EVENT_EMIT, data: any = {}, callback?: any) => {
    socketRef.current?.emit(event, data, callback);
  };

  // Web Socket On Event
  const on = (event: SOCKET_EVENT_LISTEN, cb: (data: any) => void) => {
    socketRef.current?.on(event, cb);
  };

  // Web Socket Off Event
  const off = (event: SOCKET_EVENT_LISTEN) => {
    socketRef.current?.off(event);
  };

  // Web Socket Remove Event Listener
  const removeListener = (listenerName: string) => {
    socketRef.current?.removeListener(listenerName);
  };

  // Web Socket Disconnect
  const disconnect = () => {
    socketRef.current?.disconnect();
    socketRef.current = null;
    setIsConnected(false);
  };

  const value: WebSocketContextType = {
    socket: socketRef.current,
    isConnected,
    emit,
    on,
    off,
    removeListener,
    disconnect,
    reconnect,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

// Consume Websocket hook
export const useWebSocket = (): WebSocketContextType => {
  const socketService = useContext(WebSocketContext);
  if (!socketService)
    throw new Error("WS Service must be used within a WSProvider");

  return socketService;
};

// --- useSocketEvent: subscribe + optional mount/unmount emits ---

export type UseSocketEventOptions = {
  event: SOCKET_EVENT_LISTEN;
  onMessage: (...args: any[]) => void;
  mountEvent?: SOCKET_EVENT_EMIT;
  mountData?: any;
  unmountEvent?: SOCKET_EVENT_EMIT;
  unmountData?: any;
};

export function useSocketEvent({
  event,
  onMessage,
  mountEvent,
  mountData,
  unmountEvent,
  unmountData,
}: UseSocketEventOptions) {
  const { on, off, emit } = useWebSocket();
  const onMessageRef = useRef(onMessage);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (mountEvent) {
      emit(mountEvent, mountData);
    }
  }, [emit, mountEvent, mountData]);

  useEffect(() => {
    if (!event) return;

    const handler = (...args: any[]) => {
      onMessageRef.current(...args);
    };

    on(event, handler);

    return () => {
      off(event);
      if (unmountEvent) {
        emit(unmountEvent, unmountData);
        logSocket("Cleanup: emitted unmount event", unmountEvent, unmountData);
      }
    };
  }, [event, on, off, emit, unmountEvent, unmountData]);

  return null;
}
