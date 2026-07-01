import './src/polyfills';

import { useCallback, useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useMqtt } from './src/hooks/useMqtt';
import { messageRepository } from './src/repositories/messageRepository';
import { conversationRepository } from './src/repositories/conversationRepository';
import { settingsRepository } from './src/repositories/settingsRepository';
import { ChatScreen } from './src/screens/ChatScreen';
import { ConversationsScreen } from './src/screens/ConversationsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { Conversation, CreateConversationInput, Settings } from './src/types';

type Screen = 'settings' | 'conversations' | 'chat';

export default function App() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [screen, setScreen] = useState<Screen>('conversations');
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [loadingConversations, setLoadingConversations] = useState(true);

  const { status, sendMessage, subscribe, unsubscribe, onIncoming } = useMqtt(settings, conversations);

  useEffect(() => {
    let mounted = true;

    settingsRepository.get().then((saved) => {
      if (!mounted) return;
      setSettings(saved);
      setScreen(saved ? 'conversations' : 'settings');
      setLoadingSettings(false);
    });

    conversationRepository.findAll().then((all) => {
      if (!mounted) return;
      setConversations(all);
      setLoadingConversations(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveSettings = useCallback((saved: Settings) => {
    setSettings(saved);
    setScreen('conversations');
  }, []);

  const handleCreateConversation = useCallback(
    async (input: CreateConversationInput): Promise<void> => {
      const conversation = await conversationRepository.create(input);
      setConversations((current) => [conversation, ...current]);
      subscribe(conversation.topic);
    },
    [subscribe]
  );

  const handleDeleteConversation = useCallback(
    async (conversation: Conversation) => {
      await conversationRepository.delete(conversation.id);
      unsubscribe(conversation.topic);
      setConversations((current) => current.filter((item) => item.id !== conversation.id));
      if (activeConversation?.id === conversation.id) {
        setActiveConversation(null);
        setScreen('conversations');
      }
    },
    [activeConversation, unsubscribe]
  );

  const handleOpenConversation = useCallback((conversation: Conversation) => {
    setActiveConversation(conversation);
    setScreen('chat');
  }, []);

  const handleClearHistory = useCallback(async (conversationId: string) => {
    await messageRepository.deleteByConversation(conversationId);
  }, []);

  if (loadingSettings) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      {screen === 'settings' && (
        <SettingsScreen
          settings={settings}
          onSaved={handleSaveSettings}
          onBack={settings ? () => setScreen('conversations') : undefined}
        />
      )}
      {screen === 'conversations' && (
        <ConversationsScreen
          conversations={conversations}
          status={status}
          loading={loadingConversations}
          onOpen={handleOpenConversation}
          onOpenSettings={() => setScreen('settings')}
          onCreate={handleCreateConversation}
          onDelete={handleDeleteConversation}
        />
      )}
      {screen === 'chat' && activeConversation && (
        <ChatScreen
          conversation={activeConversation}
          onBack={() => setScreen('conversations')}
          sendMessage={sendMessage}
          onIncoming={onIncoming}
          onClearHistory={handleClearHistory}
        />
      )}
    </SafeAreaProvider>
  );
}