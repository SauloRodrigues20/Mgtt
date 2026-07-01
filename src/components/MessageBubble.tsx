import { StyleSheet, Text, View } from 'react-native';
import { Message } from '../types';

export function MessageBubble({ message }: { message: Message }) {
  const sent = message.direction === 'sent';
  return <View style={[s.row, sent ? s.sent : s.recv]}><View style={[s.bub, sent ? s.sentB : s.recvB]}>{!sent && <Text style={s.sender}>{message.sender}</Text>}<Text style={[s.body, sent && s.bodySent]}>{message.body}</Text></View></View>;
}

const s = StyleSheet.create({
  row: {
    width: '100%',
    marginBottom: 10,
  },
  sent: {
    alignItems: 'flex-end',
  },
  recv: {
    alignItems: 'flex-start',
  },
  bub: {
    maxWidth: '82%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  sentB: {
    backgroundColor: '#2a6fdb',
  },
  recvB: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#eadfce',
  },
  sender: {
    color: '#8a6d4d',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  body: {
    fontSize: 15,
    color: '#2d241d',
    lineHeight: 21,
  },
  bodySent: {
    color: '#ffffff',
  },
});