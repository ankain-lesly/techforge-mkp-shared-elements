// import { log } from "@/@package/shared/lib/utils";
// import { env } from "@/config/env";
import { useAuth } from "@/stores/auth-store";
import { SOCKET_EVENT_EMIT, SOCKET_EVENT_LISTEN } from "@/types";
import type React from "react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
// import { AppState, type AppStateStatus } from "react-native";
// import { default as io, type Socket } from "socket.io-client";

const logSocket = (...args: any[]) => {
  // log("🍟 WebSocket Events: ", ...args);
};

interface WebSocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  emit: (
    event: SOCKET_EVENT_EMIT,
    data: any,
    callback?: (data: any) => void
  ) => void;
  on: (event: SOCKET_EVENT_LISTEN, cb: (data: any) => void) => void;
  off: (event: SOCKET_EVENT_LISTEN) => void;
  removeListener: (listenerName: string) => void;
  disconnect: (listenerName: string) => void;
}

const WebSocketContext = createContext<WebSocketContextType>({
  socket: null,
  isConnected: false,
  emit: () => {},
  on: () => {},
  off: () => {},
  removeListener: () => {},
  disconnect: () => {},
});

export const WebSocketProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { user, token } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  // useEffect(() => {
  //   if (user?.id && token) {
  //     const socketUrl = env.APP_SOCKET_URL;
  //     logSocket("🍟🍕♻ Setting Up WebSocket: ", socketUrl);

  //     // If already connected, skip
  //     if (socketRef.current?.connected) {
  //       logSocket("🍟 WebSocket already connected, skipping re-init.");
  //       return;
  //     }

  //     const newSocket = io(socketUrl, {
  //       transports: ["websocket"],
  //       reconnection: true,
  //       reconnectionAttempts: 5,
  //       auth: { token },
  //     });

  //     socketRef.current = newSocket;

  //     newSocket.on("connect", () => {
  //       logSocket("🍟 WebSocket Connected:", newSocket.id);
  //       setIsConnected(true);
  //     });

  //     newSocket.on("disconnect", () => {
  //       logSocket("🍟 WebSocket Disconnected");
  //       setIsConnected(false);
  //     });

  //     newSocket.on("connect_error", (err: any) => {
  //       logSocket("🍟 WebSocket Connection Error:", err.message);
  //     });

  //     // Log all outgoing events
  //     const originalEmit = newSocket.emit.bind(newSocket);
  //     newSocket.emit = (eventName, ...args) => {
  //       logSocket("📤 WebSocket Event Sent:", eventName, args);
  //       return originalEmit(eventName, ...args);
  //     };

  //     return () => {
  //       logSocket("🍟 Cleaning up WebSocket...");
  //       newSocket.off("connect");
  //       newSocket.off("disconnect");
  //       newSocket.off("connect_error");
  //       newSocket.disconnect();
  //       socketRef.current = null;
  //       setIsConnected(false);
  //     };
  //   } else {
  //     // User logged out — disconnect if socket exists
  //     if (socketRef.current) {
  //       logSocket("🍟 User missing, disconnecting socket.");
  //       socketRef.current.off("connect");
  //       socketRef.current.off("disconnect");
  //       socketRef.current.off("connect_error");
  //       socketRef.current.disconnect();
  //       socketRef.current = null;
  //       setIsConnected(false);
  //     }
  //   }
  // }, [user, token]);

  // // Foreground/background handling — reconnect when app returns to foreground
  // useEffect(() => {
  //   const handleAppState = (nextState: AppStateStatus) => {
  //     if (nextState === "active" && user?.id && token) {
  //       // Reconnect if disconnected
  //       if (socketRef.current && !socketRef.current.connected) {
  //         logSocket("🍟 App returned to foreground — reconnecting WebSocket");
  //         socketRef.current.connect();
  //       }
  //     } else if (nextState === "background") {
  //       // Disconnect on background to save battery
  //       if (socketRef.current?.connected) {
  //         logSocket("🍟 App going to background — disconnecting WebSocket");
  //         socketRef.current.disconnect();
  //       }
  //     }
  //   };

  //   const subscription = AppState.addEventListener("change", handleAppState);
  //   return () => subscription.remove();
  // }, [user, token]);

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
  };

  const value: WebSocketContextType = {
    socket: socketRef.current,
    isConnected,
    emit,
    on,
    off,
    removeListener,
    disconnect,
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

// ==================
// EventHook
// ==================

export function useSocketEvent(
  event: SOCKET_EVENT_LISTEN,
  callback: (...args: any[]) => void,
  closeEvent?: SOCKET_EVENT_EMIT,
  closeEventData?: any
) {
  // logSocket(" 📦 Registering Event: ", event, callback, closeEvent, closeEventData);
  const { on, off, emit } = useWebSocket();
  const callbackRef = useRef(callback);

  // Update callback ref when callback changes
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const handler = (...args: any[]) => {
      callbackRef.current(...args);
    };

    on(event, handler);

    return () => {
      off(event);
      if (closeEvent && closeEventData) {
        emit(closeEvent, closeEventData);
        // logSocket(" 📦 Cleanup: Emitted close event", closeEvent, closeEventData);
      }
      logSocket(" 📦 Removed Event: ", event);
    };
  }, [event, on, off, emit, closeEvent, closeEventData]);

  return null;
}
