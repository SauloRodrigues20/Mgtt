# MensagemMQTT

Aplicativo mobile/web construído com Expo, React Native e TypeScript para conversas em tempo real via MQTT, com persistência local em SQLite. O projeto foi desenhado para funcionar com fluxo simples, interface limpa e arquitetura em camadas.

## Visão Geral

O app permite:

- configurar apelido e broker MQTT;
- criar conversas por tópico;
- enviar e receber mensagens em tempo real;
- salvar histórico localmente;
- limpar histórico de mensagens;
- executar também no navegador com Expo Web.

## Tecnologias

- Expo SDK 54
- React Native 0.81
- TypeScript
- MQTT.js
- expo-sqlite
- Jest com jest-expo

## Estrutura Do Projeto

```text
src/
	components/   componentes reutilizáveis de interface
	screens/      telas principais do aplicativo
	hooks/        integração com MQTT e estado do app
	services/     cliente MQTT e abstrações de infraestrutura
	repositories/ persistência local em SQLite
	database/     inicialização e migrações do banco local
	utils/        validações e helpers
	types/        tipos compartilhados
	config.ts     valores padrão do broker
	polyfills.ts  compatibilidade para web
```

## Funcionalidades Principais

### Configuração

Na tela de ajustes é possível definir:

- apelido do usuário;
- host do broker MQTT;
- porta do broker;
- uso de SSL.

Por padrão, o app usa:

- host: `broker.hivemq.com`
- porta: `8884`
- SSL: `true`

### Conversas

Cada conversa é associada a um tópico MQTT. A lista permite:

- criar uma nova conversa;
- abrir a conversa;
- excluir uma conversa com confirmação;
- visualizar o status da conexão.

### Chat

Na tela de chat o usuário pode:

- ler o histórico salvo localmente;
- enviar mensagens para o tópico;
- receber mensagens publicadas por outros clientes;
- limpar o histórico da conversa.

## Regras De Validação

O projeto valida os principais campos para evitar configurações inválidas:

- host do broker não pode conter espaços, protocolo nem barra;
- porta deve ser um inteiro positivo;
- tópico MQTT não pode conter espaços, `#` ou `+`;
- textos obrigatórios precisam conter conteúdo real.

## Instalação

```bash
npm install
```

## Execução

### Android

```bash
npm run android
```

### iOS

```bash
npm run ios
```

### Web

```bash
npm run web
```

### Desenvolvimento local

```bash
npm start
```

## Testes

```bash
npm test
```

Se quiser validar tipagem manualmente:

```bash
npx tsc --noEmit
```

## Arquitetura

O projeto segue uma separação simples e previsível:

1. `screens` controlam a experiência do usuário.
2. `components` concentram partes visuais reutilizáveis.
3. `hooks` conectam UI, MQTT e persistência.
4. `services` encapsulam a comunicação com o broker.
5. `repositories` abstraem o acesso ao SQLite.
6. `database` inicializa a estrutura local.

Essa divisão reduz acoplamento e facilita testes e manutenção.

## Persistência Local

O histórico de conversas e mensagens é mantido em SQLite no dispositivo. Isso permite:

- abrir o app e recuperar dados anteriores;
- navegar entre conversas sem perder histórico;
- manter o uso funcional mesmo com conexão instável.

## MQTT

O app utiliza uma conexão MQTT única com suporte a:

- subscribe e unsubscribe por conversa;
- publish de mensagens;
- reconexão automática;
- tratamento de payload inválido;
- filtro para evitar eco da própria mensagem.

## Build E Web

O projeto já está preparado para execução no navegador com Expo Web. Em ambiente web, o app pode exigir dependências compatíveis com a versão do Expo instalada.

## Observações

- O broker padrão é público e pode sofrer limitações externas.
- O aplicativo depende de um broker MQTT acessível para troca de mensagens em tempo real.
- O histórico é local ao dispositivo/navegador onde o app foi executado.

## Licença

Este repositório está distribuído sob a licença definida em [LICENSE](LICENSE).