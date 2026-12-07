# Configuração do Firebase

1. Acesse https://console.firebase.google.com e crie (ou abra) seu projeto.
2. **Adicionar app > Web (</>)** e copie o objeto `firebaseConfig`.
3. Cole os valores em `firebase.js`.
4. **Authentication > Sign-in method**: ative **E-mail/senha**.
5. **Firestore Database**: crie o banco e use estas regras (só usuários logados acessam os clientes):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /clientes/{id} {
      allow read, write: if request.auth != null;
    }
  }
}
```

6. `npm install` e `npx expo start`.

## Multiplayer (Jogo da Velha Online)

O modo online usa uma coleção `partidas` no Firestore. Adicione esta regra
(junto à de `clientes`) em **Firestore Database > Regras**:

```
match /partidas/{id} {
  allow read, write: if true;   // o app acessa via REST com a API key, sem login do Firebase Auth
}
```

Para testar: abra o app em dois aparelhos (ou celular + emulador), crie uma sala em um e entre pelo outro.
