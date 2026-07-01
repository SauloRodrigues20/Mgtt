import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { messageRepository } from '../repositories/messageRepository';
import { Conversation, Message } from '../types';
import { MessageBubble } from '../components/MessageBubble';
import { isNonEmptyText } from '../utils/validation';

interface Props {
  conversation: Conversation;
  onBack: () => void;
  sendMessage: (conversation: Conversation, body: string) => Promise<Message>;
  onIncoming: (cb: (message: Message) => void) => () => void;
  onClearHistory: (conversationId: string) => Promise<void>;
}

export function ChatScreen({ conversation, onBack, sendMessage, onIncoming, onClearHistory }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [busy, setBusy] = useState(false);
  const listRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    let alive = true;
    messageRepository.findByConversation(conversation.id).then((loaded) => {
      if (alive) {
        setMessages(loaded);
      }
    });

    const offIncoming = onIncoming((message) => {
      if (message.conversationId === conversation.id) {
        setMessages((current) => [...current, message]);
      }
    });

    return () => {
      alive = false;
      offIncoming();
    };
  }, [conversation.id, onIncoming]);

  useEffect(() => {
    listRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const handleSend = async () => {
    if (!isNonEmptyText(body)) {
      return;
    }

    setSending(true);
    try {
      const created = await sendMessage(conversation, body.trim());
      setMessages((current) => [...current, created]);
      setBody('');
    } finally {
      setSending(false);
    }
  };

  const handleClearHistory = () => {
    Alert.alert('Limpar histórico', 'Apagar todas as mensagens desta conversa? A conversa será mantida.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpar',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try {
            await onClearHistory(conversation.id);
            setMessages([]);
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  };

  return <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 72 : 0}><View style={s.header}><Pressable onPress={onBack} style={s.headerButton}><Text style={s.headerButtonText}>Voltar</Text></Pressable><View style={s.headerTitleGroup}><Text style={s.title}>{conversation.name}</Text><Text style={s.topic}>{conversation.topic}</Text></View><Pressable onPress={handleClearHistory} style={s.headerButton}><Text style={s.headerButtonText}>Limpar</Text></Pressable></View><FlatList ref={listRef} data={messages} keyExtractor={(item) => item.id} renderItem={({ item }) => <MessageBubble message={item} />} contentContainerStyle={messages.length === 0 ? s.emptyList : s.messagesList} keyboardShouldPersistTaps="handled" ListEmptyComponent={<Text style={s.emptyState}>{busy ? 'Limpando…' : 'Sem mensagens.'}</Text>} /><View style={s.composer}><TextInput style={s.input} value={body} onChangeText={setBody} placeholder="Digite uma mensagem" placeholderTextColor="#9a8b7e" multiline /><Pressable onPress={handleSend} disabled={sending || !isNonEmptyText(body)} style={[s.sendButton, (sending || !isNonEmptyText(body)) && s.sendButtonDisabled]}><Text style={s.sendText}>{sending ? 'Enviando…' : 'Enviar'}</Text></Pressable></View></KeyboardAvoidingView>;
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f1e8',
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerButton: {
    backgroundColor: '#efe5d8',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  headerButtonText: {
    color: '#4d3f33',
    fontWeight: '800',
  },
  headerTitleGroup: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  title: {
    color: '#2d241d',
    fontSize: 18,
    fontWeight: '900',
  },
  topic: {
    color: '#7b6d60',
    fontSize: 12,
    marginTop: 4,
  },
  messagesList: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  emptyState: {
    textAlign: 'center',
    color: '#7b6d60',
    fontSize: 15,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eadfce',
    backgroundColor: '#fffaf2',
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: '#e2d3bf',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#2d241d',
  },
  sendButton: {
    backgroundColor: '#2a6fdb',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.55,
  },
  sendText: {
    color: '#ffffff',
    fontWeight: '800',
  },
});