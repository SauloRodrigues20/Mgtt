import mqtt, { MqttClient } from 'mqtt';
import { ConnectionStatus, MqttConnectConfig, MqttPayload, createAppError } from '../types';

export interface MqttService {
  connect(config: MqttConnectConfig): Promise<void>;
  disconnect(): void;
  subscribe(topic: string): void;
  unsubscribe(topic: string): void;
  publish(topic: string, payload: MqttPayload): void;
  onMessage(cb: (topic: string, payload: MqttPayload) => void): () => void;
  getStatus(): ConnectionStatus;
  onStatusChange(cb: (status: ConnectionStatus) => void): () => void;
}

class MqttServiceImpl implements MqttService {
  private client: MqttClient | null = null;
  private status: ConnectionStatus = 'disconnected';
  private statusListeners = new Set<(status: ConnectionStatus) => void>();
  private messageListeners = new Set<(topic: string, payload: MqttPayload) => void>();

  private setStatus(status: ConnectionStatus) {
    if (this.status === status) {
      return;
    }

    this.status = status;
    this.statusListeners.forEach((listener) => listener(status));
  }

  private handleIncomingMessage = (topic: string, payload: Buffer) => {
    try {
      const parsed = JSON.parse(payload.toString()) as MqttPayload;
      this.messageListeners.forEach((listener) => listener(topic, parsed));
    } catch {
      return;
    }
  };

  async connect(config: MqttConnectConfig): Promise<void> {
    this.disconnect();
    this.setStatus('connecting');

    const protocol = config.useSsl ? 'wss' : 'ws';
    const url = `${protocol}://${config.host}:${config.port}/mqtt`;

    return new Promise((resolve, reject) => {
      let settled = false;
      let connectionResolved = false;

      try {
        this.client = mqtt.connect(url, {
          clientId: config.clientId,
          reconnectPeriod: 5000,
          clean: true,
        });
      } catch {
        this.client = null;
        this.setStatus('error');
        reject(createAppError('CONNECTION_FAILED', 'Falha ao iniciar a conexão MQTT.'));
        return;
      }

      const handleConnect = () => {
        if (settled) {
          return;
        }

        settled = true;
        connectionResolved = true;
        this.setStatus('connected');
        resolve();
      };

      const handleReconnect = () => {
        this.setStatus('connecting');
      };

      const handleClose = () => {
        if (!connectionResolved) {
          return;
        }

        this.setStatus('disconnected');
      };

      const handleError = () => {
        if (settled) {
          this.setStatus('error');
          return;
        }

        settled = true;
        this.setStatus('error');
        reject(createAppError('CONNECTION_FAILED', 'Não foi possível conectar ao broker MQTT.'));
      };

      this.client.on('connect', handleConnect);
      this.client.on('reconnect', handleReconnect);
      this.client.on('close', handleClose);
      this.client.on('error', handleError);
      this.client.on('message', this.handleIncomingMessage);
    });
  }

  disconnect(): void {
    if (!this.client) {
      this.setStatus('disconnected');
      return;
    }

    const current = this.client;
    this.client = null;
    current.removeAllListeners();
    current.end(true);
    this.setStatus('disconnected');
  }

  subscribe(topic: string): void {
    this.client?.subscribe(topic);
  }

  unsubscribe(topic: string): void {
    this.client?.unsubscribe(topic);
  }

  publish(topic: string, payload: MqttPayload): void {
    this.client?.publish(topic, JSON.stringify(payload));
  }

  onMessage(cb: (topic: string, payload: MqttPayload) => void): () => void {
    this.messageListeners.add(cb);
    return () => {
      this.messageListeners.delete(cb);
    };
  }

  getStatus(): ConnectionStatus {
    return this.status;
  }

  onStatusChange(cb: (status: ConnectionStatus) => void): () => void {
    this.statusListeners.add(cb);
    return () => {
      this.statusListeners.delete(cb);
    };
  }
}

export const mqttService: MqttService = new MqttServiceImpl();