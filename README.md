# App Clientes

Aplicativo mobile desenvolvido com **React Native** e **Expo**, com cadastro de clientes integrado ao **Firebase Firestore** e um jogo da velha.

## Funcionalidades

- **Login local:** tela de acesso simulada, com sessão salva no aparelho via AsyncStorage.
- **Clientes:** cadastro, consulta, edição e exclusão (CRUD), com busca por nome, telefone ou e-mail.
- **Jogo da Velha:** partida para dois jogadores, com destaque da linha vencedora e placar.
- **Navegação** entre as telas e suporte ao botão "voltar" do Android.

## Tecnologias

- React Native + Expo
- React Native Paper (interface)
- AsyncStorage (sessão do usuário)
- Firebase Firestore, acessado pela API REST

## Estrutura

├── App.js                    # Navegação e controle de sessão
├── firebase.js               # Acesso ao Firestore (API REST)
├── screens/
│   ├── LoginScreen.js
│   ├── HomeScreen.js
│   ├── ClientesScreen.js
│   └── JogoDaVelhaScreen.js

## Como executar

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com) e ative o **Firestore Database**.
2. Preencha `PROJECT_ID` e `API_KEY` no `firebase.js`.
3. Publique as regras do Firestore para a coleção `clientes`.
4. Abra o projeto no [Expo Snack](https://snack.expo.dev), ou rode localmente com `npm install` e `npx expo start`.
5. Escaneie o QR code com o app **Expo Go**.

## Observações

O login é apenas demonstrativo e não protege os dados. As regras do Firestore estão abertas para facilitar os testes, então não use dados reais de clientes sem implementar autenticação.
