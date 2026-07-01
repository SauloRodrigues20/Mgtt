export function isValidBrokerHost(host: string): boolean {
  const value = host.trim();
  return Boolean(value) && !/\s/.test(value) && !/^(ws|wss|http):\/\//i.test(value) && !value.includes('/');
}

export function isValidBrokerPort(port: number): boolean {
  return Number.isInteger(port) && port > 0;
}

export function isValidTopic(topic: string): boolean {
  const value = topic.trim();
  return Boolean(value) && !/\s/.test(value) && !/[#+]/.test(value);
}

export function isNonEmptyText(text: string): boolean {
  return Boolean(text.trim());
}