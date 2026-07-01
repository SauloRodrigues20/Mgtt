import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CreateConversationInput } from '../types';
import { isNonEmptyText, isValidTopic } from '../utils/validation';

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreate: (input: CreateConversationInput) => Promise<void> | void;
}

export function NewConversationModal({ visible, onClose, onCreate }: Props) {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) {
      setName('');
      setTopic('');
      setError('');
      setSaving(false);
    }
  }, [visible]);

  const handleSubmit = async () => {
    const cleanName = name.trim();
    const cleanTopic = topic.trim();

    if (!isNonEmptyText(cleanName) || !isNonEmptyText(cleanTopic)) {
      setError('Nome e tópico são obrigatórios.');
      return;
    }

    if (!isValidTopic(cleanTopic)) {
      setError('Tópico inválido. Use um valor sem espaços e sem # ou +.');
      return;
    }

    setSaving(true);
    try {
      await onCreate({ name: cleanName, topic: cleanTopic });
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível criar a conversa.';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}><View style={s.back}><View style={s.card}><Text style={s.title}>Nova conversa</Text><TextInput placeholder="Nome" value={name} onChangeText={setName} style={s.input} placeholderTextColor="#9a8b7e" /><TextInput placeholder="Tópico MQTT" value={topic} onChangeText={setTopic} autoCapitalize="none" style={s.input} placeholderTextColor="#9a8b7e" />{!!error && <Text style={s.error}>{error}</Text>}<View style={s.actions}><Pressable onPress={onClose} style={[s.btn, s.sec]}><Text style={s.secTxt}>Cancelar</Text></Pressable><Pressable onPress={handleSubmit} style={[s.btn, s.pri]} disabled={saving}><Text style={s.priTxt}>{saving ? 'Salvando…' : 'Criar'}</Text></Pressable></View></View></View></Modal>;
}

const s = StyleSheet.create({
  back: {
    flex: 1,
    backgroundColor: 'rgba(18, 12, 8, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#fffaf2',
    borderRadius: 24,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2d241d',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e2d3bf',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#2d241d',
    marginBottom: 12,
  },
  error: {
    color: '#b33a3a',
    marginBottom: 10,
    fontSize: 13,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  btn: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sec: {
    backgroundColor: '#efe5d8',
  },
  pri: {
    backgroundColor: '#2a6fdb',
  },
  secTxt: {
    fontWeight: '700',
    color: '#4d3f33',
  },
  priTxt: {
    fontWeight: '700',
    color: '#ffffff',
  },
});