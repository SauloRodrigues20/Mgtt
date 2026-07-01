const mockPublish = jest.fn();
const mockSubscribe = jest.fn();
const mockUnsubscribe = jest.fn();
const mockEnd = jest.fn();
const mockRemoveAllListeners = jest.fn();
const listeners: Record<string, Function[]> = {};

jest.mock('mqtt', () => ({
  __esModule: true,
  default: {
    connect: jest.fn(() => ({
      on: jest.fn((event: string, cb: Function) => {
        listeners[event] ??= [];
        listeners[event].push(cb);
      }),
      publish: mockPublish,
      subscribe: mockSubscribe,
      unsubscribe: mockUnsubscribe,
      end: mockEnd,
      removeAllListeners: mockRemoveAllListeners,
    })),
  },
}));

import { mqttService } from '../mqttService';

describe('mqttService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Object.keys(listeners).forEach((key) => delete listeners[key]);
  });

  it('connect com sucesso muda status para connected', async () => {
    const promise = mqttService.connect({
      host: 'broker.hivemq.com',
      port: 8884,
      useSsl: true,
      clientId: 'client-1',
    });

    listeners.connect?.forEach((cb) => cb());
    await promise;

    expect(mqttService.getStatus()).toBe('connected');
  });

  it('subscribe e unsubscribe chamam o cliente', async () => {
    const promise = mqttService.connect({
      host: 'broker.hivemq.com',
      port: 8884,
      useSsl: true,
      clientId: 'client-1',
    });
    listeners.connect?.forEach((cb) => cb());
    await promise;

    mqttService.subscribe('t/a');
    mqttService.unsubscribe('t/a');

    expect(mockSubscribe).toHaveBeenCalledWith('t/a');
    expect(mockUnsubscribe).toHaveBeenCalledWith('t/a');
  });

  it('publish serializa payload em JSON', async () => {
    const promise = mqttService.connect({
      host: 'broker.hivemq.com',
      port: 8884,
      useSsl: true,
      clientId: 'client-1',
    });
    listeners.connect?.forEach((cb) => cb());
    await promise;

    mqttService.publish('t/a', {
      clientId: 'client-1',
      sender: 'Rafael',
      body: 'oi',
      sentAt: '2026-06-03T00:00:00.000Z',
    });

    expect(mockPublish).toHaveBeenCalledWith('t/a', JSON.stringify({
      clientId: 'client-1',
      sender: 'Rafael',
      body: 'oi',
      sentAt: '2026-06-03T00:00:00.000Z',
    }));
  });

  it('onMessage entrega payload válido e ignora JSON inválido', async () => {
    const callback = jest.fn();
    mqttService.onMessage(callback);

    const promise = mqttService.connect({
      host: 'broker.hivemq.com',
      port: 8884,
      useSsl: true,
      clientId: 'client-1',
    });
    listeners.connect?.forEach((cb) => cb());
    await promise;

    listeners.message?.forEach((cb) => cb('t/a', Buffer.from('{"clientId":"1","sender":"A","body":"x","sentAt":"2026-06-03T00:00:00.000Z"}')));
    expect(callback).toHaveBeenCalledWith('t/a', {
      clientId: '1',
      sender: 'A',
      body: 'x',
      sentAt: '2026-06-03T00:00:00.000Z',
    });

    listeners.message?.forEach((cb) => cb('t/a', Buffer.from('invalid')));
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('onStatusChange notifica mudanças', async () => {
    const callback = jest.fn();
    const off = mqttService.onStatusChange(callback);

    const promise = mqttService.connect({
      host: 'broker.hivemq.com',
      port: 8884,
      useSsl: true,
      clientId: 'client-1',
    });
    listeners.connect?.forEach((cb) => cb());
    await promise;

    expect(callback).toHaveBeenCalledWith('connecting');
    expect(callback).toHaveBeenCalledWith('connected');

    off();
  });
});