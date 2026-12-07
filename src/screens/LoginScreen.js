import React, { useState } from 'react';
import { StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, HelperText } from 'react-native-paper';

export default function LoginScreen({ onEntrar }) {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [verSenha, setVerSenha] = useState(false);
  const [erro, setErro] = useState('');

  const enviar = () => {
    setErro('');
    if (!usuario.trim() || !senha) {
      setErro('Preencha usuário e senha.');
      return;
    }
    onEntrar(usuario.trim());
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.titulo}>Entrar</Text>

      <TextInput
        label="Usuário"
        value={usuario}
        onChangeText={setUsuario}
        mode="outlined"
        autoCapitalize="none"
        style={styles.campo}
      />
      <TextInput
        label="Senha"
        value={senha}
        onChangeText={setSenha}
        mode="outlined"
        secureTextEntry={!verSenha}
        right={
          <TextInput.Icon
            icon={verSenha ? 'eye-off' : 'eye'}
            onPress={() => setVerSenha(!verSenha)}
          />
        }
        onSubmitEditing={enviar}
        style={styles.campo}
      />

      <HelperText type="error" visible={!!erro}>
        {erro}
      </HelperText>

      <Button mode="contained" onPress={enviar}>
        Entrar
      </Button>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  titulo: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 24 },
  campo: { marginBottom: 12 },
});