// import { setAPIFetchToken } from "@/@package/shared/lib/api/utils/api-fetch";
import { log } from "@/@package/shared/lib/utils";
// import { env } from "@/config/env";
import { useAuth } from "@/stores/auth-store";
import { SOCKET_EVENT_EMIT, SOCKET_EVENT_LISTEN } from "@/types";
import type React from "react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
// import { default as io } from "socket.io-client";

interface WebSocketContextType {
  socket: SocketIOClient.Socket | null;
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
  const socketRef = useRef<SocketIOClient.Socket | null>(null);

  // useEffect(() => {
  //   // Ensure we only initialize the socket if there's a valid user ID
  //   if (user?.id && token) {
  //     // BLOCK: --- Set API Fetch Token
  //     setAPIFetchToken(token);

  //     // BLOCK: --- Websocket setup
  //     const socketUrl = env.APP_SOCKET_URL;
  //     log("🍟🍕♻ Setting Up WebSocket: ", socketUrl);

  //     // If there's already a connected socket, don't create another
  //     if (socketRef.current?.connected) {
  //       log("🍟 WebSocket already connected, skipping re-init.");
  //       return;
  //     }

  //     const newSocket = io(socketUrl, {
  //       transports: ["websocket"],
  //       reconnection: true,
  //       reconnectionAttempts: 5,
  //       auth: {
  //         token: token,
  //       },
  //     });

  //     socketRef.current = newSocket;

  //     // newSocket
  //     newSocket.on("connect", () => {
  //       log("🍟 WebSocket Connected:", newSocket.id);
  //       setIsConnected(true);
  //       // newSocket.emit("joinDriverRoom", user.id);
  //     });

  //     newSocket.on("disconnect", () => {
  //       log("🍟 WebSocket Disconnected");
  //       setIsConnected(false);
  //     });

  //     newSocket.on("connect_error", (err: any) => {
  //       console.error("🍟 WebSocket Connection Error:", err.message);
  //     });

  //     // Log all outgoing events
  //     const originalEmit = newSocket.emit.bind(newSocket);
  //     newSocket.emit = (eventName, ...args) => {
  //       console.log("📤 WebSocket Event Sent:", eventName, args);
  //       return originalEmit(eventName, ...args);
  //     };

  //     return () => {
  //       log("🍟 Cleaning up WebSocket...");
  //       newSocket.off("connect");
  //       newSocket.off("disconnect");
  //       newSocket.off("connect_error");
  //       newSocket.disconnect();
  //       socketRef.current = null;
  //       setIsConnected(false);
  //     };
  //   } else {
  //     // If user logs out, disconnect the socket if it exists
  //     if (socketRef.current) {
  //       log("🍟 User missing, disconnecting socket.");
  //       socketRef.current.off("connect");
  //       socketRef.current.off("disconnect");
  //       socketRef.current.off("connect_error");
  //       socketRef.current.disconnect();
  //       socketRef.current = null;
  //       setIsConnected(false);
  //     }
  //   }
  // }, [user, token]);

  // Web Socket Emit Event
  const emit = (event: SOCKET_EVENT_EMIT, data: any = {}, callback?: any) => {
    socketRef.current?.emit(event, data, callback);
  };

  // Web Socket On Event Occure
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

  // Web Socket Remove Event Listener
  const disconnect = () => {
    socketRef.current?.disconnect();
    socketRef.current = null;
  };

  const value: WebSocketContextType = {
    socket: socketRef.current,
    isConnected: isConnected,
    emit: emit,
    on: on,
    off: off,
    removeListener: removeListener,
    disconnect: disconnect,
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
  log(" 📦 Registering Event: ", event, callback, closeEvent, closeEventData);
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
        log(" 📦 Cleanup: Emitted close event", closeEvent, closeEventData);
      }
      log(" 📦 Removed Event: ", event);
    };
  }, [event, on, off, emit, closeEvent, closeEventData]);

  return null;
}
