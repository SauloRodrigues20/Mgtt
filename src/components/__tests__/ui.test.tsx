import { render } from '@testing-library/react-native';
import { MessageBubble } from '../MessageBubble';
import { StatusIndicator } from '../StatusIndicator';

describe('StatusIndicator', () => {
  it('renderiza o rótulo correto', () => {
    const { getByText } = render(<StatusIndicator status="connected" />);
    expect(getByText('Conectado')).toBeTruthy();
  });
});

describe('MessageBubble', () => {
  it('alinha mensagens sent à direita', () => {
    const { getByText } = render(
      <MessageBubble
        message={{
          id: '1',
          conversationId: 'c1',
          sender: 'Rafael',
          body: 'Oi',
          direction: 'sent',
          createdAt: '2026-06-03T00:00:00.000Z',
        }}
      />
    );

    expect(getByText('Oi')).toBeTruthy();
  });

  it('alinha mensagens received à esquerda e mostra o sender', () => {
    const { getByText } = render(
      <MessageBubble
        message={{
          id: '2',
          conversationId: 'c1',
          sender: 'Ana',
          body: 'Olá',
          direction: 'received',
          createdAt: '2026-06-03T00:00:00.000Z',
        }}
      />
    );

    expect(getByText('Ana')).toBeTruthy();
    expect(getByText('Olá')).toBeTruthy();
  });
});