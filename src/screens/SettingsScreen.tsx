import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { DEFAULT_BROKER } from '../config';
import { settingsRepository } from '../repositories/settingsRepository';
import { Settings, UpdateSettingsInput } from '../types';
import { isValidBrokerHost, isValidBrokerPort, isNonEmptyText } from '../utils/validation';

interface Props {
  settings: Settings | null;
  onSaved: (settings: Settings) => void;
  onBack?: () => void;
}

export function SettingsScreen({ settings, onSaved, onBack }: Props) {
  const [nickname, setNickname] = useState(settings?.nickname ?? '');
  const [brokerHost, setBrokerHost] = useState(settings?.brokerHost ?? DEFAULT_BROKER.host);
  const [brokerPort, setBrokerPort] = useState(String(settings?.brokerPort ?? DEFAULT_BROKER.port));
  const [useSsl, setUseSsl] = useState(settings?.useSsl ?? DEFAULT_BROKER.useSsl);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNickname(settings?.nickname ?? '');
    setBrokerHost(settings?.brokerHost ?? DEFAULT_BROKER.host);
    setBrokerPort(String(settings?.brokerPort ?? DEFAULT_BROKER.port));
    setUseSsl(settings?.useSsl ?? DEFAULT_BROKER.useSsl);
    setError('');
  }, [settings]);

  const handleSave = async () => {
    const portNumber = Number(brokerPort);

    if (!isNonEmptyText(nickname)) {
      setError('Informe um apelido.');
      return;
    }

    if (!isValidBrokerHost(brokerHost)) {
      setError('Host inválido. Use apenas domínio ou IP sem esquema e sem espaços.');
      return;
    }

    if (!isValidBrokerPort(portNumber)) {
      setError('Porta inválida.');
      return;
    }

    setSaving(true);
    try {
      const payload: UpdateSettingsInput = {
        nickname: nickname.trim(),
        brokerHost: brokerHost.trim(),
        brokerPort: portNumber,
        useSsl,
      };
      const saved = await settingsRepository.save(payload);
      onSaved(saved);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível salvar as configurações.';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled"><Text style={s.title}>Ajustes</Text><Text style={s.subtitle}>Apelido e broker MQTT.</Text><Text style={s.label}>Apelido</Text><TextInput value={nickname} onChangeText={setNickname} style={s.input} placeholder="Seu nome" placeholderTextColor="#9a8b7e" /><Text style={s.label}>Host do broker</Text><TextInput value={brokerHost} onChangeText={setBrokerHost} style={s.input} autoCapitalize="none" placeholder="broker.hivemq.com" placeholderTextColor="#9a8b7e" /><Text style={s.label}>Porta</Text><TextInput value={brokerPort} onChangeText={setBrokerPort} style={s.input} keyboardType="numeric" placeholder="8884" placeholderTextColor="#9a8b7e" /><View style={s.switchRow}><View><Text style={s.label}>Usar SSL</Text><Text style={s.helper}>Recomendado.</Text></View><Switch value={useSsl} onValueChange={setUseSsl} /></View>{!!error && <Text style={s.error}>{error}</Text>}<Pressable onPress={handleSave} style={[s.btn, s.pri]} disabled={saving}><Text style={s.priTxt}>{saving ? 'Salvando…' : 'Salvar'}</Text></Pressable>{onBack && <Pressable onPress={onBack} style={[s.btn, s.sec]}><Text style={s.secTxt}>Voltar</Text></Pressable>}</ScrollView>;
}

const s = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#f5f1e8',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#2d241d',
    marginBottom: 6,
  },
  subtitle: {
    color: '#6e5f52',
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4d3f33',
    marginBottom: 6,
  },
  helper: {
    fontSize: 12,
    color: '#7b6d60',
    marginTop: 2,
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
    marginBottom: 14,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  error: {
    color: '#b33a3a',
    fontWeight: '600',
    marginBottom: 12,
  },
  btn: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  pri: {
    backgroundColor: '#2a6fdb',
  },
  sec: {
    backgroundColor: '#efe5d8',
  },
  priTxt: {
    color: '#ffffff',
    fontWeight: '800',
  },
  secTxt: {
    color: '#4d3f33',
    fontWeight: '800',
  },
});