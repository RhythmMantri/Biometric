import { useStore } from '../store/useStore';

class BioShieldWebSocketClient {
  constructor() {
    this.socket = null;
    this.reconnectTimeout = null;
    this.url = 'ws://localhost:8000/ws/feed';
  }

  connect() {
    console.log("Attempting to connect to BioShield WebSocket...");
    
    try {
      this.socket = new WebSocket(this.url);

      this.socket.onopen = () => {
        console.log("Connected to BioShield WebSocket");
        useStore.getState().setConnectionStatus(true);
        if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
      };

      this.socket.onmessage = (event) => {
        try {
          const alert = JSON.parse(event.data);
          // Standard mapping: expected { id, type, severity, timestamp, userId, acknowledged }
          useStore.getState().addAlert({
            ...alert,
            acknowledged: alert.acknowledged || false
          });
        } catch (err) {
          console.error("Failed to parse WebSocket message:", err);
        }
      };

      this.socket.onclose = () => {
        console.warn("WebSocket disconnected. Retrying in 5 seconds...");
        useStore.getState().setConnectionStatus(false);
        this.reconnectTimeout = setTimeout(() => this.connect(), 5000);
      };

      this.socket.onerror = (error) => {
        console.error("WebSocket Error:", error);
        this.socket.close();
      };
    } catch (err) {
      console.error("WebSocket connection failed:", err);
      this.reconnectTimeout = setTimeout(() => this.connect(), 5000);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
    }
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }
  }
}

export const wsService = new BioShieldWebSocketClient();
