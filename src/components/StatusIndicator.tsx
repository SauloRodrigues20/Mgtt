import { StyleSheet, Text, View } from 'react-native';
import { ConnectionStatus } from '../types';

const LABELS: Record<ConnectionStatus, string> = {
  connected: 'Conectado',
  connecting: 'Conectando…',
  disconnected: 'Desconectado',
  error: 'Erro de conexão',
};

const COLORS: Record<ConnectionStatus, string> = {
  connected: '#2e7d32',
  connecting: '#f9a825',
  disconnected: '#8d8d8d',
  error: '#c62828',
};

export function StatusIndicator({ status }: { status: ConnectionStatus }) {
  return <View style={s.row}><View style={[s.dot, { backgroundColor: COLORS[status] }]} /><Text style={s.txt}>{LABELS[status]}</Text></View>;
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  txt: {
    color: '#3c342f',
    fontSize: 13,
    fontWeight: '600',
  },
});