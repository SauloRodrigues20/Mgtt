import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Conversation } from '../types';

interface Props {
  conversation: Conversation;
  onPress: () => void;
  onLongPress: () => void;
}

export function ConversationItem({ conversation, onPress, onLongPress }: Props) {
  return <Pressable onPress={onPress} onLongPress={onLongPress} style={({ pressed }) => [s.card, pressed && s.p]}><View><Text style={s.title}>{conversation.name}</Text><Text style={s.topic}>{conversation.topic}</Text></View><Text style={s.chev}>›</Text></Pressable>;
}

const s = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#eadfce',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  p: {
    opacity: 0.75,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2d241d',
    marginBottom: 4,
  },
  topic: {
    fontSize: 13,
    color: '#7b6d60',
  },
  chev: {
    fontSize: 28,
    color: '#a58f79',
    marginLeft: 12,
  },
});