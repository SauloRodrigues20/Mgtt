import { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Conversation, CreateConversationInput, ConnectionStatus } from '../types';
import { ConversationItem } from '../components/ConversationItem';
import { StatusIndicator } from '../components/StatusIndicator';
import { NewConversationModal } from '../components/NewConversationModal';

interface Props {
  conversations: Conversation[];
  status: ConnectionStatus;
  loading: boolean;
  onOpen: (conversation: Conversation) => void;
  onOpenSettings: () => void;
  onCreate: (input: CreateConversationInput) => Promise<void>;
  onDelete: (conversation: Conversation) => Promise<void>;
}

export function ConversationsScreen({ conversations, status, loading, onOpen, onOpenSettings, onCreate, onDelete }: Props) {
  const [modalVisible, setModalVisible] = useState(false);

  const confirmDelete = (conversation: Conversation) => {
    Alert.alert('Excluir conversa', `Remover "${conversation.name}" e todo o histórico?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => onDelete(conversation) },
    ]);
  };

  return <View style={s.container}><View style={s.header}><View><Text style={s.title}>Conversas</Text><StatusIndicator status={status} /></View><Pressable onPress={onOpenSettings} style={s.settingsButton}><Text style={s.settingsText}>Ajustes</Text></Pressable></View><Pressable onPress={() => setModalVisible(true)} style={s.createButton}><Text style={s.createButtonText}>Nova conversa</Text></Pressable>{loading ? <Text style={s.emptyState}>Carregando…</Text> : conversations.length === 0 ? <Text style={s.emptyState}>Nenhuma conversa.</Text> : <FlatList data={conversations} keyExtractor={(item) => item.id} renderItem={({ item }) => <ConversationItem conversation={item} onPress={() => onOpen(item)} onLongPress={() => confirmDelete(item)} />} contentContainerStyle={s.list} /> }<NewConversationModal visible={modalVisible} onClose={() => setModalVisible(false)} onCreate={onCreate} /></View>;
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f1e8',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: '#2d241d',
    marginBottom: 8,
  },
  settingsButton: {
    backgroundColor: '#efe5d8',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  settingsText: {
    color: '#4d3f33',
    fontWeight: '800',
  },
  createButton: {
    backgroundColor: '#2a6fdb',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  createButtonText: {
    color: '#ffffff',
    fontWeight: '800',
  },
  list: {
    paddingBottom: 24,
  },
  emptyState: {
    color: '#6e5f52',
    textAlign: 'center',
    marginTop: 32,
    fontSize: 15,
  },
});