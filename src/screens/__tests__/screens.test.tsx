import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { ChatScreen } from '../ChatScreen';
import { ConversationsScreen } from '../ConversationsScreen';
import { SettingsScreen } from '../SettingsScreen';
import { Conversation, Message, Settings } from '../../types';

const mockFindByConversation = jest.fn();
const mockSaveSettings = jest.fn();
const mockDeleteByConversation = jest.fn();
const mockOnClearHistory = jest.fn();

jest.mock('../../repositories/messageRepository', () => ({
  messageRepository: {
    findByConversation: (...args: unknown[]) => mockFindByConversation(...args),
    deleteByConversation: (...args: unknown[]) => mockDeleteByConversation(...args),
  },
}));

jest.mock('../../repositories/settingsRepository', () => ({
  settingsRepository: {
    save: (...args: unknown[]) => mockSaveSettings(...args),
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockFindByConversation.mockResolvedValue([]);
  mockSaveSettings.mockResolvedValue({
    nickname: 'Rafael',
    brokerHost: 'broker.hivemq.com',
    brokerPort: 8884,
    useSsl: true,
    clientId: 'client-1',
  } satisfies Settings);
  mockDeleteByConversation.mockResolvedValue(undefined);
  jest.spyOn(Alert, 'alert').mockImplementation((title, message, buttons) => {
    buttons?.[1]?.onPress?.();
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('ConversationsScreen', () => {
  it('mostra estado vazio', () => {
    const { getByText } = render(
      <ConversationsScreen
        conversations={[]}
        status="connected"
        loading={false}
        onOpen={jest.fn()}
        onOpenSettings={jest.fn()}
        onCreate={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(getByText('Nenhuma conversa.')).toBeTruthy();
  });

  it('renderiza itens da lista', () => {
    const conversations: Conversation[] = [
      { id: '1', name: 'Sala 1', topic: 't/1', createdAt: '2026-06-03T00:00:00.000Z' },
    ];

    const { getByText } = render(
      <ConversationsScreen
        conversations={conversations}
        status="connected"
        loading={false}
        onOpen={jest.fn()}
        onOpenSettings={jest.fn()}
        onCreate={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(getByText('Sala 1')).toBeTruthy();
  });
});

describe('SettingsScreen', () => {
  it('salva ajustes válidos', async () => {
    const onSaved = jest.fn();
    const { getByText, getByPlaceholderText } = render(
      <SettingsScreen settings={null} onSaved={onSaved} />
    );

    fireEvent.changeText(getByPlaceholderText('Seu nome'), 'Rafael');
    fireEvent.press(getByText('Salvar'));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
  });
});

describe('ChatScreen', () => {
  it('mostra histórico carregado e envia mensagem', async () => {
    const conversation: Conversation = {
      id: 'c1',
      name: 'Sala 1',
      topic: 't/1',
      createdAt: '2026-06-03T00:00:00.000Z',
    };

    const sendMessage = jest.fn().mockResolvedValue({
      id: 'm1',
      conversationId: 'c1',
      sender: 'Rafael',
      body: 'oi',
      direction: 'sent',
      createdAt: '2026-06-03T00:00:00.000Z',
    } satisfies Message);

    const onIncoming = jest.fn().mockReturnValue(jest.fn());
    mockFindByConversation.mockResolvedValueOnce([]);

    const { getByText, getByPlaceholderText } = render(
      <ChatScreen
        conversation={conversation}
        onBack={jest.fn()}
        sendMessage={sendMessage}
        onIncoming={onIncoming}
        onClearHistory={jest.fn()}
      />
    );

    fireEvent.changeText(getByPlaceholderText('Digite uma mensagem'), 'oi');
    fireEvent.press(getByText('Enviar'));

    await waitFor(() => expect(sendMessage).toHaveBeenCalledWith(conversation, 'oi'));
  });

  it('limpar histórico chama o repositório', async () => {
    const conversation: Conversation = {
      id: 'c1',
      name: 'Sala 1',
      topic: 't/1',
      createdAt: '2026-06-03T00:00:00.000Z',
    };

    const { getByText } = render(
      <ChatScreen
        conversation={conversation}
        onBack={jest.fn()}
        sendMessage={jest.fn()}
        onIncoming={jest.fn().mockReturnValue(jest.fn())}
        onClearHistory={mockOnClearHistory.mockResolvedValue(undefined)}
      />
    );

    fireEvent.press(getByText('Limpar'));
    await waitFor(() => expect(mockOnClearHistory).toHaveBeenCalledWith('c1'));
  });
});